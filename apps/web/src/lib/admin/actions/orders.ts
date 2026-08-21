'use server';

import { z } from 'zod';
import { prisma } from '@/lib/db';
import { apiInternal } from '../api-client';
import { ALLOWED_TRANSITIONS } from '../order-transitions';
import { audit } from '../audit';
import { assertAdmin } from '../session';
import type { ActionResult } from './products';

/**
 * Order operations. Payment-affecting actions (mark paid, refund) go through the api service so
 * the same idempotent code path as webhooks is used; status changes and shipments are local.
 */

const statusSchema = z.object({
  orderId: z.string().min(1),
  status: z.enum([
    'PENDING',
    'AWAITING_PAYMENT',
    'PAID',
    'PROCESSING',
    'READY',
    'SHIPPED',
    'DELIVERED',
    'CANCELLED',
  ]),
  note: z.string().max(500).optional(),
  sendEmail: z.boolean().default(false),
});

export async function changeOrderStatus(
  raw: z.input<typeof statusSchema>,
): Promise<ActionResult<{ emailSent: boolean }>> {
  const session = await assertAdmin('orders.status');
  const parsed = statusSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, code: 'INVALID_INPUT' };
  const { orderId, status, note, sendEmail } = parsed.data;
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { payments: { orderBy: { createdAt: 'desc' }, take: 1 } },
  });
  if (!order) return { ok: false, code: 'NOT_FOUND' };
  if (!ALLOWED_TRANSITIONS[order.status].includes(status))
    return {
      ok: false,
      code: 'INVALID_TRANSITION',
      message: `Переход ${order.status} → ${status} не разрешён.`,
    };

  // PAID must go through the payment path (stock commit + confirmation e-mail).
  if (status === 'PAID') {
    const payment = order.payments[0];
    if (!payment) return { ok: false, code: 'NO_PAYMENT' };
    const r = await apiInternal<{ changed: boolean }>(`/payments/${payment.id}/mark-paid`, {
      adminUserId: session.id,
      source: `admin:${session.email}`,
    });
    if (!r.ok)
      return {
        ok: false,
        code: 'API_ERROR',
        message: `Сервис api не отвечает (${r.status}): ${r.error}`,
      };
    return { ok: true, data: { emailSent: true } };
  }

  let historyId: string | null = null;
  await prisma.$transaction(async (tx) => {
    await tx.order.update({
      where: { id: orderId },
      data: { status, ...(status === 'CANCELLED' ? { cancelledAt: new Date() } : {}) },
    });
    const history = await tx.orderStatusHistory.create({
      data: {
        orderId,
        fromStatus: order.status,
        toStatus: status,
        adminUserId: session.id,
        note: note || null,
        emailSent: false,
      },
    });
    historyId = history.id;
    if (status === 'CANCELLED') {
      const items = await tx.orderItem.findMany({
        where: { orderId, isService: false, variantId: { not: null } },
      });
      const committed =
        (await tx.inventoryMovement.count({ where: { orderId, reason: 'SALE' } })) > 0;
      const returned =
        (await tx.inventoryMovement.count({ where: { orderId, reason: 'RETURN' } })) > 0;
      for (const item of items) {
        if (!item.variantId) continue;
        const inv = await tx.inventory.findUnique({ where: { variantId: item.variantId } });
        if (!inv) continue;
        if (committed && !returned) {
          // Stock was already sold (paid / COD): put it back and record the return movement.
          await tx.inventory.update({
            where: { variantId: item.variantId },
            data: { quantityOnHand: { increment: item.quantity } },
          });
          await tx.inventoryMovement.create({
            data: { variantId: item.variantId, delta: item.quantity, reason: 'RETURN', orderId },
          });
        } else if (!committed && order.reservedUntil) {
          // Unpaid order: release the reservation.
          await tx.inventory.update({
            where: { variantId: item.variantId },
            data: {
              quantityReserved: { decrement: Math.min(item.quantity, inv.quantityReserved) },
            },
          });
        }
      }
      await tx.order.update({ where: { id: orderId }, data: { reservedUntil: null } });
    }
    await audit(
      session,
      'ORDER_STATUS_CHANGED',
      'Order',
      orderId,
      { from: order.status, to: status, note },
      tx,
    );
  });

  let emailSent = false;
  if (sendEmail && status === 'SHIPPED') {
    const r = await apiInternal<{ queued: boolean }>(`/orders/${orderId}/notify`, {
      event: 'shipped',
    });
    emailSent = r.ok;
    if (r.ok && historyId)
      await prisma.orderStatusHistory.update({
        where: { id: historyId },
        data: { emailSent: true },
      });
  }
  return { ok: true, data: { emailSent } };
}

const shipmentSchema = z.object({
  orderId: z.string().min(1),
  carrier: z.string().trim().min(2).max(60),
  trackingNumber: z.string().trim().max(80).optional(),
  trackingUrl: z.string().trim().url().max(300).optional().or(z.literal('')),
  sendEmail: z.boolean().default(true),
});

/** Creates the shipment record, moves the order to SHIPPED and (optionally, after preview) e-mails the customer. */
export async function createShipment(
  raw: z.input<typeof shipmentSchema>,
): Promise<ActionResult<{ emailSent: boolean }>> {
  const session = await assertAdmin('orders.status');
  const parsed = shipmentSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, code: 'INVALID_INPUT' };
  const d = parsed.data;
  const order = await prisma.order.findUnique({ where: { id: d.orderId } });
  if (!order) return { ok: false, code: 'NOT_FOUND' };
  await prisma.$transaction(async (tx) => {
    await tx.shipment.create({
      data: {
        orderId: d.orderId,
        carrier: d.carrier,
        trackingNumber: d.trackingNumber || null,
        trackingUrl: d.trackingUrl || null,
        shippedAt: new Date(),
      },
    });
    if (order.status !== 'SHIPPED' && ALLOWED_TRANSITIONS[order.status].includes('SHIPPED')) {
      await tx.order.update({ where: { id: d.orderId }, data: { status: 'SHIPPED' } });
      await tx.orderStatusHistory.create({
        data: {
          orderId: d.orderId,
          fromStatus: order.status,
          toStatus: 'SHIPPED',
          adminUserId: session.id,
          note: `${d.carrier} ${d.trackingNumber ?? ''}`.trim(),
        },
      });
    }
    await audit(
      session,
      'SHIPMENT_CREATED',
      'Order',
      d.orderId,
      { carrier: d.carrier, trackingNumber: d.trackingNumber },
      tx,
    );
  });
  let emailSent = false;
  if (d.sendEmail) {
    const r = await apiInternal<{ queued: boolean }>(`/orders/${d.orderId}/notify`, {
      event: 'shipped',
    });
    emailSent = r.ok;
  }
  return { ok: true, data: { emailSent } };
}

export async function markOrderPaid(orderId: string): Promise<ActionResult> {
  const session = await assertAdmin('orders.payments');
  const payment = await prisma.payment.findFirst({
    where: { orderId },
    orderBy: { createdAt: 'desc' },
  });
  if (!payment) return { ok: false, code: 'NO_PAYMENT' };
  const r = await apiInternal<{ changed: boolean }>(`/payments/${payment.id}/mark-paid`, {
    adminUserId: session.id,
    source: `admin:${session.email}`,
  });
  if (!r.ok)
    return {
      ok: false,
      code: 'API_ERROR',
      message: `Сервис api не отвечает (${r.status}): ${r.error}`,
    };
  return { ok: true, data: undefined };
}

const refundSchema = z.object({
  orderId: z.string().min(1),
  amountCents: z.number().int().min(1),
  reason: z.string().trim().max(300).optional(),
});

export async function refundOrder(
  raw: z.input<typeof refundSchema>,
): Promise<ActionResult<{ status: string }>> {
  const session = await assertAdmin('orders.payments');
  const parsed = refundSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, code: 'INVALID_INPUT' };
  const payment = await prisma.payment.findFirst({
    where: { orderId: parsed.data.orderId, status: { in: ['PAID', 'PARTIALLY_REFUNDED'] } },
    orderBy: { createdAt: 'desc' },
  });
  if (!payment)
    return {
      ok: false,
      code: 'NO_PAID_PAYMENT',
      message: 'У заказа нет оплаченного платежа, который можно было бы вернуть.',
    };
  if (parsed.data.amountCents > payment.amountCents - payment.refundedCents)
    return { ok: false, code: 'AMOUNT_TOO_HIGH', message: 'Сумма превышает остаток платежа.' };
  const r = await apiInternal<{ status: string }>(`/payments/${payment.id}/refund`, {
    amountCents: parsed.data.amountCents,
    adminUserId: session.id,
    reason: parsed.data.reason,
  });
  if (!r.ok)
    return {
      ok: false,
      code: 'API_ERROR',
      message: `Не удалось выполнить возврат (${r.status}): ${r.error}`,
    };
  await audit(session, 'REFUND_REQUESTED', 'Order', parsed.data.orderId, {
    amountCents: parsed.data.amountCents,
    reason: parsed.data.reason,
    providerStatus: r.data.status,
  });
  return { ok: true, data: r.data };
}

export async function resendOrderEmail(
  orderId: string,
  event: 'order_created' | 'payment_confirmed' | 'shipped',
): Promise<ActionResult> {
  const session = await assertAdmin('orders.status');
  const r = await apiInternal<{ queued: boolean }>(`/orders/${orderId}/notify`, { event });
  if (!r.ok)
    return { ok: false, code: 'API_ERROR', message: `Не удалось отправить письмо (${r.status}).` };
  await audit(session, 'ORDER_EMAIL_RESENT', 'Order', orderId, { event });
  return { ok: true, data: undefined };
}

/** Rendered HTML of the e-mail the customer would receive — shown before sending. */
export async function previewOrderEmail(
  orderId: string,
  event: 'order_created' | 'payment_confirmed' | 'shipped',
): Promise<ActionResult<{ subject: string; html: string }>> {
  await assertAdmin('orders.view');
  const r = await apiInternal<{ subject: string; html: string }>(`/orders/${orderId}/preview`, {
    event,
  });
  if (!r.ok)
    return { ok: false, code: 'API_ERROR', message: `Предпросмотр недоступен (${r.status}).` };
  return { ok: true, data: r.data };
}

export async function saveInternalNote(orderId: string, note: string): Promise<ActionResult> {
  const session = await assertAdmin('orders.notes');
  await prisma.order.update({
    where: { id: orderId },
    data: { internalNote: note.slice(0, 4000) },
  });
  await audit(session, 'ORDER_NOTE_UPDATED', 'Order', orderId);
  return { ok: true, data: undefined };
}

const installSchema = z.object({
  orderId: z.string().min(1),
  scheduledAt: z.string().datetime().nullable(),
});

export async function scheduleInstallation(
  raw: z.input<typeof installSchema>,
): Promise<ActionResult> {
  const session = await assertAdmin('orders.status');
  const parsed = installSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, code: 'INVALID_INPUT' };
  await prisma.order.update({
    where: { id: parsed.data.orderId },
    data: {
      installationScheduledAt: parsed.data.scheduledAt ? new Date(parsed.data.scheduledAt) : null,
    },
  });
  await audit(session, 'INSTALLATION_SCHEDULED', 'Order', parsed.data.orderId, {
    scheduledAt: parsed.data.scheduledAt,
  });
  return { ok: true, data: undefined };
}
