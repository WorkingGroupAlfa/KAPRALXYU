import { Prisma, prisma, type OrderStatus, type PaymentStatus } from '@karpan/db';
import type { WebhookEvent } from '@karpan/shared';
import { logger } from '../lib/logger.js';
import { sendOrderEmail } from '../mail/send.js';

/**
 * Order state transitions driven by payment events. Rules:
 *  - a webhook event is processed at most once (PaymentWebhookEvent unique on provider+eventId)
 *  - final states are never downgraded (PAID/PROCESSING/SHIPPED/DELIVERED/REFUNDED/CANCELLED)
 *  - marking paid converts stock reservations into SALE movements exactly once
 */

const FINAL: ReadonlySet<OrderStatus> = new Set([
  'PAID',
  'PROCESSING',
  'READY',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
  'REFUNDED',
]);

export type WebhookOutcome = 'PROCESSED' | 'DUPLICATE' | 'UNKNOWN_PAYMENT' | 'IGNORED';

export async function applyWebhookEvent(event: WebhookEvent): Promise<WebhookOutcome> {
  const payment = await prisma.payment.findFirst({
    where: { provider: event.provider, providerPaymentId: event.providerPaymentId },
    include: { order: true },
  });

  // Replay check first (cheap), but the event row is only persisted after the handler succeeded —
  // a failed handler must stay retryable by the provider instead of being recorded as "seen".
  const seen = await prisma.paymentWebhookEvent.findUnique({
    where: { provider_eventId: { provider: event.provider, eventId: event.eventId } },
    select: { id: true },
  });
  if (seen) return 'DUPLICATE';

  const outcome = await handleWebhookEvent(event, payment);
  try {
    await prisma.paymentWebhookEvent.create({
      data: {
        provider: event.provider,
        eventId: event.eventId,
        paymentId: payment?.id ?? null,
        type: event.type,
        rawPayload: event.rawPayload as Prisma.InputJsonValue,
      },
    });
  } catch (error) {
    // Concurrent delivery of the same event: the other worker won; both applied an idempotent change.
    if (!(error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002'))
      throw error;
  }
  return outcome;
}

type PaymentWithOrder = Prisma.PaymentGetPayload<{ include: { order: true } }>;

async function handleWebhookEvent(
  event: WebhookEvent,
  payment: PaymentWithOrder | null,
): Promise<WebhookOutcome> {
  if (!payment) return 'UNKNOWN_PAYMENT';
  if (event.type === 'IGNORED') return 'IGNORED';

  switch (event.type) {
    case 'PAYMENT_SUCCEEDED': {
      // The captured amount must cover the order; anything less is left for a human (partial capture).
      if (event.amountCents !== undefined && event.amountCents < payment.amountCents) {
        logger.error(
          { paymentId: payment.id, expected: payment.amountCents, received: event.amountCents },
          'payment amount mismatch — not marking paid',
        );
        await prisma.payment.update({
          where: { id: payment.id },
          data: { rawPayload: event.rawPayload as Prisma.InputJsonValue },
        });
        await prisma.auditLog.create({
          data: {
            action: 'PAYMENT_AMOUNT_MISMATCH',
            entityType: 'Order',
            entityId: payment.orderId,
            diff: {
              paymentId: payment.id,
              expected: payment.amountCents,
              received: event.amountCents,
            },
          },
        });
        return 'IGNORED';
      }
      await markPaid(payment.id, { source: `webhook:${event.provider}:${event.eventId}` });
      return 'PROCESSED';
    }
    case 'PAYMENT_FAILED':
      await prisma.payment.update({
        where: { id: payment.id },
        data: {
          status: payment.status === 'PAID' ? 'PAID' : 'FAILED',
          rawPayload: event.rawPayload as Prisma.InputJsonValue,
        },
      });
      return 'PROCESSED';
    case 'REFUNDED':
    case 'PARTIALLY_REFUNDED': {
      const refunded = event.amountCents ?? payment.amountCents;
      const status: PaymentStatus =
        refunded >= payment.amountCents ? 'REFUNDED' : 'PARTIALLY_REFUNDED';
      await prisma.$transaction(async (tx) => {
        await tx.payment.update({
          where: { id: payment.id },
          data: { status, refundedCents: refunded },
        });
        if (status === 'REFUNDED' && payment.order.status !== 'REFUNDED') {
          await tx.order.update({
            where: { id: payment.orderId },
            data: {
              status: 'REFUNDED',
              statusHistory: {
                create: {
                  fromStatus: payment.order.status,
                  toStatus: 'REFUNDED',
                  note: `webhook:${event.provider}`,
                },
              },
            },
          });
        }
      });
      return 'PROCESSED';
    }
  }
}

/** Marks a payment (and its order) as paid; idempotent. Used by webhooks and by the admin for bank transfers. */
export async function markPaid(
  paymentId: string,
  opts: { source: string; adminUserId?: string },
): Promise<{ changed: boolean; orderId: string }> {
  const payment = await prisma.payment.findUnique({
    where: { id: paymentId },
    include: { order: true },
  });
  if (!payment) throw new Error('Payment not found');
  const order = payment.order;
  const alreadyPaid =
    payment.status === 'PAID' && (order.paidAt !== null || FINAL.has(order.status));
  const closed = order.status === 'CANCELLED' || order.status === 'REFUNDED';
  if (closed) {
    // Late payment on a closed order: record it for the admin (refund/re-open), touch no stock.
    await prisma.$transaction(async (tx) => {
      await tx.payment.update({ where: { id: payment.id }, data: { status: 'PAID' } });
      await tx.auditLog.create({
        data: {
          adminUserId: opts.adminUserId ?? null,
          action: 'PAYMENT_ON_CLOSED_ORDER',
          entityType: 'Order',
          entityId: order.id,
          diff: { paymentId, source: opts.source, status: order.status },
        },
      });
    });
    logger.warn({ orderId: order.id, status: order.status }, 'payment received on closed order');
    return { changed: false, orderId: order.id };
  }

  await prisma.$transaction(async (tx) => {
    await tx.payment.update({ where: { id: payment.id }, data: { status: 'PAID' } });
    if (!FINAL.has(order.status)) {
      await tx.order.update({
        where: { id: order.id },
        data: {
          status: 'PAID',
          paidAt: order.paidAt ?? new Date(),
          statusHistory: {
            create: {
              fromStatus: order.status,
              toStatus: 'PAID',
              adminUserId: opts.adminUserId ?? null,
              note: opts.source,
            },
          },
        },
      });
    } else if (!order.paidAt) {
      await tx.order.update({ where: { id: order.id }, data: { paidAt: new Date() } });
    }
    await commitReservations(tx, order.id);
    await ensureInvoice(tx, order.id);
    await tx.auditLog.create({
      data: {
        adminUserId: opts.adminUserId ?? null,
        action: 'PAYMENT_MARKED_PAID',
        entityType: 'Order',
        entityId: order.id,
        diff: { paymentId, source: opts.source },
      },
    });
  });

  if (!alreadyPaid) {
    void sendOrderEmail(order.id, 'payment_confirmed').catch((err: unknown) =>
      logger.error({ err, orderId: order.id }, 'payment_confirmed email failed'),
    );
  }
  return { changed: !alreadyPaid, orderId: order.id };
}

/** Records a refund confirmed by the provider or done manually; full refunds move the order to REFUNDED. */
export async function recordRefund(
  paymentId: string,
  amountCents: number,
  opts: { source: string; reason?: string },
): Promise<void> {
  const payment = await prisma.payment.findUnique({
    where: { id: paymentId },
    include: { order: true },
  });
  if (!payment) throw new Error('Payment not found');
  const refunded = Math.min(payment.amountCents, payment.refundedCents + amountCents);
  const status: PaymentStatus = refunded >= payment.amountCents ? 'REFUNDED' : 'PARTIALLY_REFUNDED';
  await prisma.$transaction(async (tx) => {
    await tx.payment.update({
      where: { id: payment.id },
      data: { status, refundedCents: refunded },
    });
    if (status === 'REFUNDED' && payment.order.status !== 'REFUNDED') {
      await tx.order.update({
        where: { id: payment.orderId },
        data: {
          status: 'REFUNDED',
          statusHistory: {
            create: { fromStatus: payment.order.status, toStatus: 'REFUNDED', note: opts.source },
          },
        },
      });
    }
    await tx.auditLog.create({
      data: {
        action: 'PAYMENT_REFUNDED',
        entityType: 'Order',
        entityId: payment.orderId,
        diff: { paymentId, amountCents, source: opts.source, reason: opts.reason ?? null },
      },
    });
  });
}

/** Converts reservations into SALE stock movements once per order (same rule as the web checkout for COD). */
export async function commitReservations(
  tx: Prisma.TransactionClient,
  orderId: string,
): Promise<void> {
  const existing = await tx.inventoryMovement.count({ where: { orderId, reason: 'SALE' } });
  if (existing > 0) return;
  const items = await tx.orderItem.findMany({
    where: { orderId, isService: false, variantId: { not: null } },
  });
  const order = await tx.order.findUnique({
    where: { id: orderId },
    select: { reservedUntil: true },
  });
  const stillReserved = order?.reservedUntil !== null;
  for (const item of items) {
    if (!item.variantId) continue;
    const inv = await tx.inventory.findUnique({ where: { variantId: item.variantId } });
    if (!inv) continue;
    await tx.inventory.update({
      where: { variantId: item.variantId },
      data: {
        quantityOnHand: { decrement: item.quantity },
        // If the reservation was already released by the cron, do not decrement reserved again.
        ...(stillReserved
          ? { quantityReserved: { decrement: Math.min(item.quantity, inv.quantityReserved) } }
          : {}),
      },
    });
    await tx.inventoryMovement.create({
      data: { variantId: item.variantId, delta: -item.quantity, reason: 'SALE', orderId },
    });
  }
  await tx.order.update({ where: { id: orderId }, data: { reservedUntil: null } });
}

/**
 * Cron: releases stock reservations of orders whose reservation window has expired and that are
 * still unpaid. The order itself stays AWAITING_PAYMENT (bank transfer may still arrive; the admin
 * then re-checks availability when marking it paid).
 */
let releasing = false;

export async function releaseExpiredReservations(now = new Date()): Promise<number> {
  // Overlap guard (slow run vs. next tick) — a second API instance is handled by the atomic claim below.
  if (releasing) return 0;
  releasing = true;
  try {
    return await releaseExpiredReservationsInner(now);
  } finally {
    releasing = false;
  }
}

async function releaseExpiredReservationsInner(now: Date): Promise<number> {
  const orders = await prisma.order.findMany({
    where: { reservedUntil: { lt: now }, status: { in: ['PENDING', 'AWAITING_PAYMENT'] } },
    include: { items: true },
    take: 100,
  });
  let released = 0;
  for (const order of orders) {
    await prisma.$transaction(async (tx) => {
      // Atomic claim: only the worker that flips reservedUntil → null releases the stock.
      const claimed = await tx.order.updateMany({
        where: { id: order.id, reservedUntil: { not: null } },
        data: { reservedUntil: null },
      });
      if (claimed.count === 0) return;
      for (const item of order.items) {
        if (item.isService || !item.variantId) continue;
        const inv = await tx.inventory.findUnique({ where: { variantId: item.variantId } });
        if (!inv) continue;
        await tx.inventory.update({
          where: { variantId: item.variantId },
          data: { quantityReserved: { decrement: Math.min(item.quantity, inv.quantityReserved) } },
        });
      }
      await tx.auditLog.create({
        data: {
          action: 'RESERVATION_RELEASED',
          entityType: 'Order',
          entityId: order.id,
          diff: { orderNumber: order.orderNumber },
        },
      });
    });
    released += 1;
  }
  return released;
}

/** Cron: deletes expired anonymous carts. */
export async function purgeExpiredCarts(now = new Date()): Promise<number> {
  const result = await prisma.cart.deleteMany({ where: { expiresAt: { lt: now } } });
  return result.count;
}

/**
 * Tax invoice (daňový doklad) for a paid order — one per order, gap-free yearly sequence
 * `FYY-NNNNNN` (Act 222/2004 Z. z. § 71–74 requires a consecutive numbering series).
 * Amount snapshots are stored on the Invoice row; the document itself is rendered from the order.
 */
export async function ensureInvoice(
  tx: Prisma.TransactionClient,
  orderId: string,
): Promise<string | null> {
  const existing = await tx.invoice.findFirst({ where: { orderId, isProforma: false } });
  if (existing) return existing.invoiceNumber;
  const order = await tx.order.findUnique({
    where: { id: orderId },
    select: { totalCents: true, vatCents: true },
  });
  if (!order) return null;
  const year = new Date().getFullYear();
  const seq = `invoice_seq_${year}`;
  await tx.$executeRawUnsafe(`CREATE SEQUENCE IF NOT EXISTS "${seq}" START 1`);
  const rows = await tx.$queryRawUnsafe<Array<{ nextval: bigint }>>(`SELECT nextval('"${seq}"')`);
  const n = Number(rows[0]?.nextval ?? 1);
  const invoiceNumber = `F${String(year).slice(-2)}-${String(n).padStart(6, '0')}`;
  await tx.invoice.create({
    data: {
      orderId,
      invoiceNumber,
      totalCents: order.totalCents,
      vatCents: order.vatCents,
      isProforma: false,
    },
  });
  await tx.auditLog.create({
    data: {
      action: 'INVOICE_ISSUED',
      entityType: 'Order',
      entityId: orderId,
      diff: { invoiceNumber },
    },
  });
  return invoiceNumber;
}
