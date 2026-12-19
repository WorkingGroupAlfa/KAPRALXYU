import 'server-only';
import { randomBytes } from 'node:crypto';
import type { AppLocale } from '@karpan/shared';
import { type Prisma, prisma } from '@/lib/db';
import type { OrderStatus, PaymentStatus } from '@karpan/db';

/** Order helpers shared by the checkout action, thank-you page and status endpoint. */

/** Human-readable order number YY-NNNNNN from a per-year Postgres sequence (gap-free enough, monotonic). */
export async function nextOrderNumber(
  tx: Prisma.TransactionClient,
  now = new Date(),
): Promise<string> {
  const year = now.getFullYear();
  const seq = `order_seq_${year}`; // identifier built from an integer only
  const [known] = await tx.$queryRawUnsafe<Array<{ exists: boolean }>>(
    `SELECT to_regclass('"${seq}"') IS NOT NULL AS exists`,
  );
  if (!known?.exists) {
    // First order of the year: simultaneous orders would both try to create the sequence and fail.
    await tx.$executeRawUnsafe(`SELECT pg_advisory_xact_lock(hashtext('${seq}'))`);
    await tx.$executeRawUnsafe(`CREATE SEQUENCE IF NOT EXISTS "${seq}" START 1`);
  }
  const rows = await tx.$queryRawUnsafe<Array<{ n: bigint }>>(`SELECT nextval('"${seq}"') AS n`);
  const n = Number(rows[0]?.n ?? 1);
  return `${String(year).slice(-2)}-${String(n).padStart(6, '0')}`;
}

export function newAccessToken(): string {
  return randomBytes(18).toString('base64url');
}

export interface OrderSummaryDto {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  locale: AppLocale;
  email: string;
  phone: string;
  totalCents: number;
  subtotalCents: number;
  discountCents: number;
  couponCode: string | null;
  shippingCents: number;
  paymentFeeCents: number;
  vatCents: number;
  vatBreakdown: Array<{ vatRateBp: number; baseCents: number; vatCents: number }>;
  isReverseCharge: boolean;
  paymentProvider: string | null;
  paymentMethodKind: string | null;
  paymentStatus: PaymentStatus | null;
  providerPaymentId: string | null;
  installChoice: string | null;
  installerCertNumber: string | null;
  shippingMethodKey: string | null;
  pickupPointName: string | null;
  createdAt: string;
  paidAt: string | null;
  /** Final invoice number once issued (after payment); null before. */
  invoiceNumber: string | null;
  items: Array<{
    name: string;
    sku: string;
    quantity: number;
    unitPriceCents: number;
    lineTotalCents: number;
    isService: boolean;
    recyclingFeeCents: number;
  }>;
  shippingAddress: {
    firstName: string | null;
    lastName: string | null;
    companyName: string | null;
    street: string;
    streetNo: string;
    city: string;
    postalCode: string;
    countryCode: string;
  } | null;
  bankInstructions: {
    iban: string;
    bic: string | null;
    accountHolder: string | null;
    variableSymbol: string;
    dueAt: string | null;
    payBySquare: string | null;
  } | null;
}

/** Loads an order for the customer-facing pages; the access token guards against enumeration. */
export async function getOrderByNumberAndToken(
  orderNumber: string,
  token: string,
): Promise<OrderSummaryDto | null> {
  if (!token) return null;
  const order = await prisma.order.findFirst({
    where: { orderNumber, accessToken: token },
    include: {
      items: true,
      payments: { orderBy: { createdAt: 'desc' }, take: 1 },
      shippingAddress: true,
      invoices: { where: { isProforma: false }, orderBy: { issuedAt: 'asc' }, take: 1 },
    },
  });
  if (!order) return null;
  const payment = order.payments[0] ?? null;
  const raw =
    (payment?.rawPayload as { instructions?: OrderSummaryDto['bankInstructions'] } | null) ?? null;
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    status: order.status,
    locale: order.locale.toLowerCase() as AppLocale,
    email: order.email,
    phone: order.phone,
    totalCents: order.totalCents,
    subtotalCents: order.subtotalCents,
    discountCents: order.discountCents,
    couponCode: order.couponCode,
    shippingCents: order.shippingCents,
    paymentFeeCents: order.paymentFeeCents,
    vatCents: order.vatCents,
    vatBreakdown: order.vatBreakdown as OrderSummaryDto['vatBreakdown'],
    isReverseCharge: order.isReverseCharge,
    paymentProvider: order.paymentProvider,
    paymentMethodKind: order.paymentMethodKind,
    paymentStatus: payment?.status ?? null,
    providerPaymentId: payment?.providerPaymentId ?? null,
    installChoice: order.installChoice,
    installerCertNumber: order.installerCertNumber,
    shippingMethodKey: order.shippingMethodKey,
    pickupPointName: order.pickupPointName,
    createdAt: order.createdAt.toISOString(),
    paidAt: order.paidAt?.toISOString() ?? null,
    invoiceNumber: order.invoices[0]?.invoiceNumber ?? null,
    items: order.items.map((i) => ({
      name: i.productNameSnapshot,
      sku: i.skuSnapshot,
      quantity: i.quantity,
      unitPriceCents: i.unitPriceCents,
      lineTotalCents: i.lineTotalCents,
      isService: i.isService,
      recyclingFeeCents: i.recyclingFeeCents,
    })),
    shippingAddress: order.shippingAddress
      ? {
          firstName: order.shippingAddress.firstName,
          lastName: order.shippingAddress.lastName,
          companyName: order.shippingAddress.companyName,
          street: order.shippingAddress.street,
          streetNo: order.shippingAddress.streetNo,
          city: order.shippingAddress.city,
          postalCode: order.shippingAddress.postalCode,
          countryCode: order.shippingAddress.countryCode,
        }
      : null,
    bankInstructions:
      order.paymentProvider === 'bank_transfer' && raw?.instructions ? raw.instructions : null,
  };
}

/** Lightweight status for polling on the "checking payment" page. */
export async function getOrderStatus(
  orderNumber: string,
  token: string,
): Promise<{ status: OrderStatus; paymentStatus: PaymentStatus | null } | null> {
  const order = await prisma.order.findFirst({
    where: { orderNumber, accessToken: token },
    select: {
      status: true,
      payments: { orderBy: { createdAt: 'desc' }, take: 1, select: { status: true } },
    },
  });
  if (!order) return null;
  return { status: order.status, paymentStatus: order.payments[0]?.status ?? null };
}
