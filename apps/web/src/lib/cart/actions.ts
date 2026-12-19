'use server';

import { getLocale } from 'next-intl/server';
import { z } from 'zod';
import {
  installationInputSchema,
  isAppLocale,
  quoteInstallation,
  type AppLocale,
} from '@karpan/shared';
import { prisma } from '@/lib/db';
import { limitAction } from '@/lib/rate-limit';
import { getInstallationTariff } from '@/lib/settings';
import { ensureCartId, findCartId } from './session';
import { getCartById } from './queries';
import { evaluateCoupon } from '@/lib/checkout/coupons';

/**
 * Cart mutations (Server Actions). Every input is validated with Zod; every action returns a
 * discriminated result so client components can toast without try/catch gymnastics.
 */

export type ActionResult<T = undefined> =
  { ok: true; data: T } | { ok: false; code: string; message?: string };

const addSchema = z.object({
  variantId: z.string().min(1),
  quantity: z.coerce.number().int().min(1).max(20).default(1),
  /** Optional installation configuration for the paired service line. */
  installation: installationInputSchema.optional(),
  /** Variant id of the installation service to add together with the device. */
  installationVariantId: z.string().min(1).optional(),
});

export type AddToCartInput = z.input<typeof addSchema>;

async function currentLocale(): Promise<AppLocale> {
  const l = await getLocale();
  return isAppLocale(l) ? l : 'sk';
}

async function assertSellable(
  variantId: string,
  quantity: number,
): Promise<{ ok: true } | { ok: false; code: string }> {
  const variant = await prisma.productVariant.findUnique({
    where: { id: variantId },
    include: {
      inventory: true,
      product: { select: { status: true, type: true, stockPolicy: true } },
    },
  });
  if (!variant || variant.product.status !== 'ACTIVE') return { ok: false, code: 'NOT_AVAILABLE' };
  if (variant.product.type !== 'SERVICE' && variant.product.stockPolicy === 'TRACKED') {
    const available =
      (variant.inventory?.quantityOnHand ?? 0) - (variant.inventory?.quantityReserved ?? 0);
    if (available < quantity) return { ok: false, code: 'INSUFFICIENT_STOCK' };
  }
  return { ok: true };
}

export async function addToCart(raw: AddToCartInput): Promise<ActionResult<{ itemCount: number }>> {
  const parsed = addSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, code: 'INVALID_INPUT' };
  const input = parsed.data;
  // Abuse guard: a person never adds more than ~60 lines a minute; scripts do.
  if (!(await limitAction('addToCart', 60, 60_000)).ok) return { ok: false, code: 'RATE_LIMITED' };

  const check = await assertSellable(input.variantId, input.quantity);
  if (!check.ok) return check;

  const cartId = await ensureCartId(await currentLocale());

  // Configured installation: price is computed server-side from the tariff, never taken from the client.
  // The service line carries labour + materials + surcharges so cart total == "Cena s montážou".
  let installationPriceCents: number | undefined;
  if (input.installationVariantId && input.installation) {
    const device = await prisma.productVariant.findUnique({
      where: { id: input.variantId },
      select: { priceCents: true },
    });
    const tariff = await getInstallationTariff();
    const quote = quoteInstallation(device?.priceCents ?? 0, input.installation, tariff);
    installationPriceCents = quote.totalCents - quote.deviceCents;
  }

  await prisma.$transaction(async (tx) => {
    // Two quick clicks may run at the same time on different servers: one waits for the other.
    await tx.$queryRaw`SELECT id FROM "Cart" WHERE id = ${cartId} FOR UPDATE`;
    const existing = await tx.cartItem.findUnique({
      where: { cartId_variantId: { cartId, variantId: input.variantId } },
    });
    if (existing) {
      await tx.cartItem.update({
        where: { id: existing.id },
        data: { quantity: Math.min(20, existing.quantity + input.quantity) },
      });
    } else {
      await tx.cartItem.create({
        data: { cartId, variantId: input.variantId, quantity: input.quantity },
      });
    }
    if (input.installationVariantId) {
      const svc = await tx.cartItem.findUnique({
        where: { cartId_variantId: { cartId, variantId: input.installationVariantId } },
      });
      const configuration = input.installation ?? undefined;
      if (svc) {
        await tx.cartItem.update({
          where: { id: svc.id },
          data: {
            quantity: svc.quantity + input.quantity,
            configuration,
            unitPriceOverrideCents: installationPriceCents ?? null,
          },
        });
      } else {
        await tx.cartItem.create({
          data: {
            cartId,
            variantId: input.installationVariantId,
            quantity: input.quantity,
            configuration,
            unitPriceOverrideCents: installationPriceCents ?? null,
          },
        });
      }
    }
  });

  const agg = await prisma.cartItem.aggregate({ where: { cartId }, _sum: { quantity: true } });
  return { ok: true, data: { itemCount: agg._sum.quantity ?? 0 } };
}

const updateSchema = z.object({
  itemId: z.string().min(1),
  quantity: z.coerce.number().int().min(0).max(20),
});

export async function updateCartItem(raw: z.input<typeof updateSchema>): Promise<ActionResult> {
  const parsed = updateSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, code: 'INVALID_INPUT' };
  const cartId = await findCartId();
  if (!cartId) return { ok: false, code: 'NO_CART' };
  const item = await prisma.cartItem.findFirst({ where: { id: parsed.data.itemId, cartId } });
  if (!item) return { ok: false, code: 'NOT_FOUND' };
  if (parsed.data.quantity === 0) {
    await prisma.cartItem.delete({ where: { id: item.id } });
  } else {
    const check = await assertSellable(item.variantId, parsed.data.quantity);
    if (!check.ok) return check;
    await prisma.cartItem.update({
      where: { id: item.id },
      data: { quantity: parsed.data.quantity },
    });
  }
  return { ok: true, data: undefined };
}

export async function removeCartItem(itemId: string): Promise<ActionResult> {
  return updateCartItem({ itemId, quantity: 0 });
}

const couponSchema = z.string().trim().min(2).max(40);

/** Stores a coupon code on the cart after validating it against the current lines. */
export async function applyCoupon(
  raw: string,
): Promise<ActionResult<{ code: string; discountCents: number; freeShipping: boolean }>> {
  const parsed = couponSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, code: 'INVALID_INPUT' };
  // Coupon codes are guessable — keep brute force slow.
  if (!(await limitAction('coupon', 10, 10 * 60_000)).ok)
    return { ok: false, code: 'RATE_LIMITED' };
  const cartId = await findCartId();
  if (!cartId) return { ok: false, code: 'EMPTY_CART' };
  const locale = await currentLocale();
  const cart = await getCartById(cartId, locale);
  if (!cart || cart.lines.length === 0) return { ok: false, code: 'EMPTY_CART' };
  const ev = await evaluateCoupon(parsed.data, cart.lines);
  if (!ev.ok) return { ok: false, code: ev.reason };
  await prisma.cart.update({ where: { id: cartId }, data: { couponCode: ev.code } });
  return {
    ok: true,
    data: { code: ev.code, discountCents: ev.discountCents, freeShipping: ev.freeShipping },
  };
}

export async function removeCoupon(): Promise<ActionResult> {
  const cartId = await findCartId();
  if (cartId) await prisma.cart.update({ where: { id: cartId }, data: { couponCode: null } });
  return { ok: true, data: undefined };
}
