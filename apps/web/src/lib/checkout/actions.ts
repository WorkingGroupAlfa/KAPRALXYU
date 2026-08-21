'use server';

import { headers } from 'next/headers';
import { getLocale } from 'next-intl/server';
import { z } from 'zod';
import {
  checkoutInputSchema,
  isAppLocale,
  lookupCompanyByIco,
  normalizeInstallerCertNumber,
  quoteInstallation,
  toDbLocale,
  validateVatNumber,
  type AppLocale,
  type CheckoutValues,
  type CompanyLookupResult,
} from '@karpan/shared';
import type { OrderStatus, PaymentMethodKind, PaymentStatus } from '@karpan/db';
import { type Prisma, prisma } from '@/lib/db';
import { getCart, type CartDto } from '@/lib/cart/queries';
import { readCartToken } from '@/lib/cart/session';
import { getPathname } from '@/i18n/navigation';
import { getInstallationTariff, getSettings } from '@/lib/settings';
import { limitAction } from '@/lib/rate-limit';
import { log } from '@/lib/log';
import { commitReservations } from './reservations';
import { evaluateCoupon } from './coupons';
import { siteUrl } from '@/lib/site';
import { notifyOrderEvent } from './notify';
import { newAccessToken, nextOrderNumber } from './orders';
import { getPaymentOptions, getPaymentRegistry } from './payments';
import { priceOrder } from './pricing';
import { getShippingOptions } from './shipping';

/**
 * placeOrder — the single write path of the checkout.
 *  1. validate input (Zod) and re-load the cart server-side
 *  2. enforce F-gas: pre-charged equipment needs an installation choice
 *  3. price everything on the server (VAT/OSS, shipping, payment fee)
 *  4. in one transaction: customer, addresses, order (PENDING), items (snapshots), stock reservation,
 *     payment row (INITIATED), status history, audit log
 *  5. create the payment with the provider; PENDING → AWAITING_PAYMENT (or PROCESSING for COD)
 *  6. clear the cart, notify (e-mail via api), return where to send the customer
 * The webhook — not the redirect — is what marks online payments as PAID.
 */

export type PlaceOrderResult =
  | {
      ok: true;
      orderNumber: string;
      accessToken: string;
      next: 'thank_you' | 'stripe' | 'redirect';
      redirectUrl?: string;
      clientSecret?: string;
    }
  | {
      ok: false;
      code:
        | 'INVALID_INPUT'
        | 'EMPTY_CART'
        | 'INSTALL_CHOICE_REQUIRED'
        | 'SHIPPING_UNAVAILABLE'
        | 'PAYMENT_UNAVAILABLE'
        | 'INSUFFICIENT_STOCK'
        | 'PAYMENT_FAILED'
        | 'COUPON_EXHAUSTED'
        | 'RATE_LIMITED';
      fields?: Record<string, string>;
      message?: string;
    };

async function currentLocale(): Promise<AppLocale> {
  const l = await getLocale();
  return isAppLocale(l) ? l : 'sk';
}

function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join('.') || '_';
    if (!out[key])
      out[key] =
        issue.message === 'required' || issue.message === 'business_required'
          ? issue.message
          : 'invalid';
  }
  return out;
}

async function findInstallationServiceVariant(cart: CartDto): Promise<{
  variantId: string;
  priceCents: number;
  name: string;
  sku: string;
  vatRateBp: number;
} | null> {
  const deviceProductIds = cart.lines
    .filter((l) => l.requiresCertifiedInstall)
    .map((l) => l.productId);
  if (deviceProductIds.length === 0) return null;
  const rel = await prisma.productRelation.findFirst({
    where: {
      productId: { in: deviceProductIds },
      kind: 'REQUIRED_SERVICE',
      relatedProduct: { status: 'ACTIVE', type: 'SERVICE' },
    },
    include: {
      relatedProduct: {
        include: { variants: { where: { isDefault: true }, take: 1 }, translations: true },
      },
    },
  });
  const variant = rel?.relatedProduct.variants[0];
  if (!rel || !variant) return null;
  const t =
    rel.relatedProduct.translations.find((x) => x.locale === 'SK') ??
    rel.relatedProduct.translations[0];
  return {
    variantId: variant.id,
    priceCents: variant.priceCents,
    name: t?.name ?? rel.relatedProduct.sku,
    sku: variant.sku,
    vatRateBp: variant.vatRateBp,
  };
}

export async function placeOrder(raw: unknown): Promise<PlaceOrderResult> {
  // Abuse guard: a real customer places a handful of orders per hour at most.
  if (!(await limitAction('placeOrder', 6, 10 * 60_000)).ok)
    return { ok: false, code: 'RATE_LIMITED' };
  const parsed = checkoutInputSchema.safeParse(raw);
  if (!parsed.success)
    return { ok: false, code: 'INVALID_INPUT', fields: fieldErrors(parsed.error) };
  const input: CheckoutValues = parsed.data;
  if (input.website) return { ok: false, code: 'INVALID_INPUT' }; // honeypot

  const locale = await currentLocale();
  const cart = await getCart(locale);
  if (!cart || cart.lines.length === 0) return { ok: false, code: 'EMPTY_CART' };

  // --- F-gas ---------------------------------------------------------------------------------
  const needsInstallChoice = cart.requiresInstallChoice;
  if (needsInstallChoice && !input.installChoice)
    return { ok: false, code: 'INSTALL_CHOICE_REQUIRED', fields: { installChoice: 'required' } };
  const installationVariant = needsInstallChoice
    ? await findInstallationServiceVariant(cart)
    : null;
  const ourInstallation = input.installChoice === 'OUR_INSTALLATION';
  if (ourInstallation && !installationVariant)
    return { ok: false, code: 'INSTALL_CHOICE_REQUIRED', message: 'no_service' };

  // Working copy of the cart: add (or reprice) the installation service line if our installation was chosen.
  const tariff = await getInstallationTariff();
  const lines = cart.lines.filter(
    (l) =>
      !(ourInstallation && installationVariant && l.variantId === installationVariant.variantId),
  );
  let installationConfig: Record<string, unknown> | null = null;
  if (ourInstallation && installationVariant) {
    const devices = lines.filter((l) => l.requiresCertifiedInstall);
    const deviceCents = devices.reduce((s, l) => s + l.unitPriceCents * l.quantity, 0);
    const config = input.installation ?? { pipeLengthM: 3, floor: '1', condensatePump: false };
    const quote = quoteInstallation(deviceCents, config, tariff);
    installationConfig = { ...config };
    lines.push({
      id: 'installation',
      variantId: installationVariant.variantId,
      productId: '',
      name: installationVariant.name,
      variantLabel: null,
      sku: installationVariant.sku,
      href: '',
      image: null,
      unitPriceCents: quote.totalCents - quote.deviceCents,
      vatRateBp: installationVariant.vatRateBp,
      recyclingFeeCents: 0,
      quantity: 1,
      lineTotalCents: quote.totalCents - quote.deviceCents,
      isService: true,
      requiresCertifiedInstall: false,
      available: null,
      configuration: installationConfig,
      weightGrams: 0,
      fulfillmentKind: 'SERVICE_VISIT',
      productType: 'SERVICE',
      categoryId: null,
    });
  }
  // Coupon: re-evaluated against the final lines (an invalid code is silently dropped here; the
  // cart page already told the customer why it no longer applies).
  const couponEval = cart.coupon ? await evaluateCoupon(cart.coupon.code, lines) : null;
  const coupon = couponEval?.ok ? couponEval : null;
  const workingCart: CartDto = {
    ...cart,
    lines,
    hasInstallationService: lines.some((l) => l.isService),
    coupon: coupon
      ? {
          code: coupon.code,
          valid: true,
          reason: null,
          kind: coupon.kind,
          discountCents: coupon.discountCents,
          freeShipping: coupon.freeShipping,
        }
      : null,
    discountCents: coupon?.discountCents ?? 0,
  };

  // --- Shipping -----------------------------------------------------------------------------
  const shippingOptions = await getShippingOptions(workingCart, locale, {
    installationChosen: ourInstallation,
    countryCode: input.shipping.countryCode,
  });
  const shipping = shippingOptions.find((o) => o.key === input.shippingMethodKey);
  if (!shipping)
    return { ok: false, code: 'SHIPPING_UNAVAILABLE', fields: { shippingMethodKey: 'invalid' } };

  // --- VAT context (OSS / reverse charge) -----------------------------------------------------
  let vatValidated = false;
  if (input.isBusiness && input.icDph) {
    const vies = await validateVatNumber(input.icDph);
    vatValidated = vies.checked && vies.valid;
  }
  const preliminary = await priceOrder(workingCart, {
    shipToCountry: input.shipping.countryCode,
    isBusiness: input.isBusiness,
    vatNumberValidated: vatValidated,
    shippingCents: shipping.priceCents,
    paymentFeeCents: 0,
    discountCents: workingCart.discountCents,
  });

  // --- Payment option (COD limit is evaluated on the goods subtotal, same as the checkout page) ---
  const options = await getPaymentOptions(preliminary.subtotalCents);
  const option = options.find((o) => o.provider === input.paymentProvider);
  if (!option || !option.available)
    return { ok: false, code: 'PAYMENT_UNAVAILABLE', fields: { paymentProvider: 'invalid' } };
  const pricing = option.feeCents
    ? await priceOrder(workingCart, {
        shipToCountry: input.shipping.countryCode,
        isBusiness: input.isBusiness,
        vatNumberValidated: vatValidated,
        shippingCents: shipping.priceCents,
        paymentFeeCents: option.feeCents,
        discountCents: workingCart.discountCents,
      })
    : preliminary;

  const registry = await getPaymentRegistry();
  const provider = registry.byKey(input.paymentProvider);
  if (!provider) return { ok: false, code: 'PAYMENT_UNAVAILABLE' };
  const methodKind: PaymentMethodKind = option.methodKind;

  const hdrs = await headers();
  const ipCountry = hdrs.get('cf-ipcountry') ?? hdrs.get('x-vercel-ip-country') ?? null;
  const settings = await getSettings();
  const ttl = settings['checkout.reservationTtlMinutes'];
  const reservationMinutes =
    typeof ttl === 'number' && ttl > 0 ? ttl : Number(process.env.RESERVATION_TTL_MINUTES ?? 30);
  const reservedUntil = new Date(Date.now() + reservationMinutes * 60_000);
  const isCod = input.paymentProvider === 'cod';

  // --- Transaction ---------------------------------------------------------------------------
  let created: {
    id: string;
    orderNumber: string;
    accessToken: string;
    paymentId: string;
    idempotencyKey: string;
  };
  try {
    created = await prisma.$transaction(async (tx) => {
      // Stock check + reservation (row-level: increment reserved only if enough on hand).
      for (const l of pricing.lines) {
        if (l.line.productType === 'SERVICE' || l.line.available === null) continue;
        const updated = await tx.$executeRaw`
          UPDATE "Inventory" SET "quantityReserved" = "quantityReserved" + ${l.line.quantity}, "updatedAt" = now()
          WHERE "variantId" = ${l.line.variantId} AND "quantityOnHand" - "quantityReserved" >= ${l.line.quantity}`;
        if (updated === 0) throw new Error(`INSUFFICIENT_STOCK:${l.line.sku}`);
      }

      const customer = await tx.customer.upsert({
        where: { email: input.email },
        create: {
          email: input.email,
          phone: input.phone,
          firstName: input.shipping.firstName,
          lastName: input.shipping.lastName,
          isBusiness: input.isBusiness,
          companyName: input.companyName || null,
          ico: input.ico || null,
          dic: input.dic || null,
          icDph: input.icDph || null,
          vatNumberValidatedAt: vatValidated ? new Date() : null,
          defaultLocale: toDbLocale(locale),
          marketingConsentAt: input.marketingConsent ? new Date() : null,
        },
        update: {
          phone: input.phone,
          firstName: input.shipping.firstName,
          lastName: input.shipping.lastName,
          ...(input.isBusiness
            ? {
                isBusiness: true,
                companyName: input.companyName || null,
                ico: input.ico || null,
                dic: input.dic || null,
                icDph: input.icDph || null,
              }
            : {}),
          ...(vatValidated ? { vatNumberValidatedAt: new Date() } : {}),
          ...(input.marketingConsent ? { marketingConsentAt: new Date() } : {}),
        },
      });

      const shippingAddress = await tx.address.create({
        data: {
          customerId: customer.id,
          kind: 'SHIPPING',
          ...addressData(input.shipping),
          companyName: input.isBusiness
            ? input.companyName || null
            : input.shipping.companyName || null,
        },
      });
      const billingSource =
        input.billingSameAsShipping || !input.billing ? input.shipping : input.billing;
      const billingAddress = await tx.address.create({
        data: {
          customerId: customer.id,
          kind: 'BILLING',
          ...addressData(billingSource),
          companyName: input.isBusiness
            ? input.companyName || null
            : billingSource.companyName || null,
        },
      });

      if (coupon) {
        // Consume one use; a race past maxUses is tolerated (checked again here, not locked).
        const row = await tx.coupon.findUnique({ where: { code: coupon.code } });
        if (row && row.isActive && (row.maxUses === null || row.usedCount < row.maxUses))
          await tx.coupon.update({
            where: { code: coupon.code },
            data: { usedCount: { increment: 1 } },
          });
        else throw new Error('COUPON_EXHAUSTED');
      }
      const orderNumber = await nextOrderNumber(tx);
      const accessToken = newAccessToken();
      const order = await tx.order.create({
        data: {
          orderNumber,
          accessToken,
          customerId: customer.id,
          email: input.email,
          phone: input.phone,
          firstName: input.shipping.firstName,
          lastName: input.shipping.lastName,
          isBusiness: input.isBusiness,
          companyName: input.isBusiness ? input.companyName || null : null,
          ico: input.isBusiness ? input.ico || null : null,
          dic: input.isBusiness ? input.dic || null : null,
          icDph: input.isBusiness ? input.icDph || null : null,
          locale: toDbLocale(locale),
          status: 'PENDING',
          currency: 'EUR',
          couponCode: coupon?.code ?? null,
          subtotalCents: pricing.subtotalCents,
          discountCents: pricing.discountCents,
          shippingCents: pricing.shippingCents,
          paymentFeeCents: pricing.paymentFeeCents,
          vatCents: pricing.vatCents,
          totalCents: pricing.totalCents,
          vatBreakdown: pricing.vatBreakdown as unknown as Prisma.InputJsonValue,
          isReverseCharge: pricing.isReverseCharge,
          customerNote: input.customerNote || null,
          billingAddressId: billingAddress.id,
          shippingAddressId: shippingAddress.id,
          shippingMethodKey: shipping.key,
          pickupPointName: input.pickupPointName || null,
          requiresInstallation: needsInstallChoice,
          installChoice: input.installChoice ?? null,
          installerCertNumber:
            input.installChoice === 'OWN_CERTIFIED_INSTALLER' && input.installerCertNumber
              ? normalizeInstallerCertNumber(input.installerCertNumber)
              : null,
          paymentProvider: provider.key,
          paymentMethodKind: methodKind,
          termsAcceptedAt: new Date(),
          ipCountry,
          reservedUntil,
          items: {
            create: pricing.lines.map((l) => ({
              variantId: l.line.variantId,
              productNameSnapshot: l.line.variantLabel
                ? `${l.line.name} — ${l.line.variantLabel}`
                : l.line.name,
              skuSnapshot: l.line.sku,
              unitPriceCents: l.unitPriceCents,
              quantity: l.line.quantity,
              vatRateBp: l.vatRateBp,
              lineTotalCents: l.lineTotalCents,
              recyclingFeeCents: l.recyclingFeeCents,
              isService: l.line.isService,
              configuration: (l.line.configuration as Prisma.InputJsonValue | null) ?? undefined,
            })),
          },
          statusHistory: { create: { fromStatus: null, toStatus: 'PENDING', note: 'checkout' } },
        },
      });

      const idempotencyKey = `order:${order.id}:attempt:1`;
      const payment = await tx.payment.create({
        data: {
          orderId: order.id,
          provider: provider.key,
          methodKind,
          status: 'INITIATED',
          amountCents: pricing.totalCents,
          idempotencyKey,
        },
      });

      // Audit: the F-gas choice is part of the compliance trail.
      await tx.auditLog.create({
        data: {
          action: 'ORDER_CREATED',
          entityType: 'Order',
          entityId: order.id,
          diff: {
            orderNumber,
            totalCents: pricing.totalCents,
            paymentProvider: provider.key,
            requiresInstallation: needsInstallChoice,
            installChoice: input.installChoice ?? null,
            installerCertNumber: order.installerCertNumber,
            vatMode: pricing.vat.mode,
          } as Prisma.InputJsonValue,
          ip: hdrs.get('x-forwarded-for')?.split(',')[0]?.trim() ?? null,
          userAgent: hdrs.get('user-agent') ?? null,
        },
      });

      return { id: order.id, orderNumber, accessToken, paymentId: payment.id, idempotencyKey };
    });
  } catch (error) {
    if (error instanceof Error && error.message.startsWith('INSUFFICIENT_STOCK'))
      return { ok: false, code: 'INSUFFICIENT_STOCK', message: error.message.split(':')[1] };
    if (error instanceof Error && error.message === 'COUPON_EXHAUSTED')
      return { ok: false, code: 'COUPON_EXHAUSTED' };
    log.error('placeOrder transaction failed', {
      err: error,
      cartId: cart.id,
      provider: input.paymentProvider,
    });
    throw error;
  }

  // --- Provider payment (outside the transaction: network) ------------------------------------
  const thankYouPath = getPathname({
    href: {
      pathname: '/pokladna/dakujeme/[orderNumber]',
      params: { orderNumber: created.orderNumber },
    },
    locale,
  });
  const returnUrl = `${siteUrl}${thankYouPath}?t=${created.accessToken}`;
  let result: Awaited<ReturnType<typeof provider.createPayment>>;
  try {
    result = await provider.createPayment({
      orderId: created.id,
      orderNumber: created.orderNumber,
      amountCents: pricing.totalCents,
      currency: 'EUR',
      locale,
      methodKind,
      customer: {
        email: input.email,
        name: `${input.shipping.firstName} ${input.shipping.lastName}`,
        phone: input.phone,
      },
      returnUrl,
      cancelUrl: `${siteUrl}${getPathname({ href: '/pokladna', locale })}`,
      idempotencyKey: created.idempotencyKey,
    });
  } catch (error) {
    log.error('payment provider createPayment failed', {
      err: error,
      orderNumber: created.orderNumber,
      provider: input.paymentProvider,
    });
    await prisma.payment.update({
      where: { id: created.paymentId },
      data: {
        status: 'FAILED',
        rawPayload: { error: error instanceof Error ? error.message : String(error) },
      },
    });
    return {
      ok: false,
      code: 'PAYMENT_FAILED',
      message: error instanceof Error ? error.message : undefined,
    };
  }

  const nextStatus: OrderStatus = isCod ? 'PROCESSING' : 'AWAITING_PAYMENT';
  const paymentStatus: PaymentStatus = 'INITIATED';
  await prisma.$transaction(async (tx) => {
    await tx.payment.update({
      where: { id: created.paymentId },
      data: {
        providerPaymentId: result.providerPaymentId,
        status: paymentStatus,
        rawPayload: {
          kind: result.kind,
          ...(result.kind === 'OFFLINE'
            ? { instructions: serializeInstructions(result.instructions) }
            : {}),
        } as Prisma.InputJsonValue,
      },
    });
    await tx.order.update({
      where: { id: created.id },
      data: {
        status: nextStatus,
        statusHistory: {
          create: { fromStatus: 'PENDING', toStatus: nextStatus, note: `payment:${provider.key}` },
        },
      },
    });
    if (isCod) {
      // COD is confirmed immediately: turn reservations into sales.
      await commitReservations(tx, created.id);
    }
  });

  // Clear the cart (keep the cookie; the cart row is reused).
  const token = await readCartToken();
  if (token) await prisma.cartItem.deleteMany({ where: { cart: { sessionToken: token } } });

  void notifyOrderEvent(created.id, 'order_created');

  if (result.kind === 'CLIENT_SECRET')
    return {
      ok: true,
      orderNumber: created.orderNumber,
      accessToken: created.accessToken,
      next: 'stripe',
      clientSecret: result.clientSecret,
    };
  if (result.kind === 'REDIRECT')
    return {
      ok: true,
      orderNumber: created.orderNumber,
      accessToken: created.accessToken,
      next: 'redirect',
      redirectUrl: result.redirectUrl,
    };
  return {
    ok: true,
    orderNumber: created.orderNumber,
    accessToken: created.accessToken,
    next: 'thank_you',
  };
}

function addressData(a: CheckoutValues['shipping']) {
  return {
    firstName: a.firstName,
    lastName: a.lastName,
    street: a.street,
    streetNo: a.streetNo,
    city: a.city,
    postalCode: a.postalCode.replace(/\s+/g, ' '),
    countryCode: a.countryCode,
    note: a.note || null,
  };
}

function serializeInstructions(i: {
  iban?: string;
  bic?: string;
  accountHolder?: string;
  variableSymbol?: string;
  amountCents: number;
  payBySquare?: string;
  dueAt?: Date;
  note?: string;
}) {
  return {
    iban: i.iban ?? null,
    bic: i.bic ?? null,
    accountHolder: i.accountHolder ?? null,
    variableSymbol: i.variableSymbol ?? null,
    amountCents: i.amountCents,
    payBySquare: i.payBySquare ?? null,
    dueAt: i.dueAt?.toISOString() ?? null,
    note: i.note ?? null,
  };
}

/** IČO lookup for the B2B block (registry stub until the RPO integration is configured). */
export async function lookupIco(ico: string): Promise<CompanyLookupResult> {
  const parsed = z
    .string()
    .trim()
    .regex(/^\d{8}$/)
    .safeParse(ico);
  if (!parsed.success) return { found: false, checked: true };
  return lookupCompanyByIco(parsed.data);
}
