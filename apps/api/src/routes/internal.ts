import { timingSafeEqual } from 'node:crypto';
import { Router, type NextFunction, type Request, type Response } from 'express';
import { z } from 'zod';
import { prisma } from '@karpan/db';
import { env } from '../env.js';
import { logger } from '../lib/logger.js';
import { previewOrderEmail, sendOrderEmail } from '../mail/send.js';
import { payments } from '../payments/registry.js';
import { markPaid, recordRefund, releaseExpiredReservations } from '../services/orders.js';

/** Internal endpoints called by the web app (shared secret in x-internal-token). Not public. */
export const internalRouter: Router = Router();

function tokenMatches(given: unknown): boolean {
  if (typeof given !== 'string') return false;
  const a = Buffer.from(given);
  const b = Buffer.from(env.INTERNAL_API_TOKEN);
  return a.length === b.length && timingSafeEqual(a, b);
}

function requireInternalToken(req: Request, res: Response, next: NextFunction): void {
  if (!tokenMatches(req.headers['x-internal-token'])) {
    res.status(401).json({ error: 'UNAUTHORIZED' });
    return;
  }
  next();
}
internalRouter.use(requireInternalToken);

const notifySchema = z.object({ event: z.enum(['order_created', 'payment_confirmed', 'shipped']) });

internalRouter.post('/orders/:orderId/notify', async (req, res) => {
  const parsed = notifySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'INVALID_INPUT' });
    return;
  }
  // Queued, not awaited: rendering + PDF attachments (fetched from the web app) must never hold
  // up the checkout response — and the web app may be the very process waiting on this call.
  const { orderId } = req.params;
  void sendOrderEmail(orderId, parsed.data.event).catch((err: unknown) =>
    logger.error({ err, orderId, event: parsed.data.event }, 'order email failed'),
  );
  res.status(202).json({ queued: true });
});

/** Rendered e-mail (subject + HTML) for the admin preview dialog; nothing is sent. */
internalRouter.post('/orders/:orderId/preview', async (req, res) => {
  const parsed = notifySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'INVALID_INPUT' });
    return;
  }
  res.json(await previewOrderEmail(req.params.orderId, parsed.data.event));
});

/** Refund through the provider (Stripe) or a manual record (bank transfer / COD). */
internalRouter.post('/payments/:paymentId/refund', async (req, res) => {
  const body = z
    .object({
      amountCents: z.number().int().min(1),
      adminUserId: z.string().optional(),
      reason: z.string().max(300).optional(),
    })
    .safeParse(req.body ?? {});
  if (!body.success) {
    res.status(400).json({ error: 'INVALID_INPUT' });
    return;
  }
  const payment = await prisma.payment.findUnique({ where: { id: req.params.paymentId } });
  if (!payment || !payment.providerPaymentId) {
    res.status(404).json({ error: 'NOT_FOUND' });
    return;
  }
  const provider = payments.byKey(payment.provider);
  if (!provider) {
    res.status(400).json({ error: 'UNKNOWN_PROVIDER' });
    return;
  }
  try {
    const result = await provider.refund(payment.providerPaymentId, body.data.amountCents);
    // Stripe confirms asynchronously via charge.refunded; manual providers are recorded right away.
    if (result.status === 'SUCCEEDED' || payment.provider !== 'stripe') {
      await recordRefund(payment.id, body.data.amountCents, {
        source: `admin:${body.data.adminUserId ?? 'unknown'}`,
        reason: body.data.reason,
      });
    }
    res.json({ status: result.status, providerRefundId: result.providerRefundId });
  } catch (error) {
    req.log.error({ err: error }, 'refund failed');
    res.status(502).json({
      error: 'REFUND_FAILED',
      message: error instanceof Error ? error.message : 'unknown',
    });
  }
});

/** Admin (phase 4) marks a bank transfer as paid; kept here so the same idempotent path is used. */
internalRouter.post('/payments/:paymentId/mark-paid', async (req, res) => {
  const body = z
    .object({ adminUserId: z.string().optional(), source: z.string().default('admin') })
    .safeParse(req.body ?? {});
  if (!body.success) {
    res.status(400).json({ error: 'INVALID_INPUT' });
    return;
  }
  const result = await markPaid(req.params.paymentId, {
    source: body.data.source,
    adminUserId: body.data.adminUserId,
  });
  res.json(result);
});

/** Manual trigger of the reservation-release job (ops / tests). */
internalRouter.post('/jobs/release-reservations', async (_req, res) => {
  const released = await releaseExpiredReservations();
  res.json({ released });
});
