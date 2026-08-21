import { Router } from 'express';
import { NotConfiguredError } from '@karpan/shared';
import { payments } from '../payments/registry.js';
import { applyWebhookEvent } from '../services/orders.js';

/**
 * Payment webhooks — the single source of truth for payment status.
 * Raw body is required for signature verification (mounted with express.raw in app.ts).
 * Replays are safe: PaymentWebhookEvent(provider, eventId) is unique.
 */
export const webhooksRouter: Router = Router();

webhooksRouter.post('/:provider', async (req, res) => {
  const provider = payments.byKey(req.params.provider);
  if (!provider) {
    res.status(404).json({ error: 'UNKNOWN_PROVIDER', provider: req.params.provider });
    return;
  }
  const rawBody: Buffer = Buffer.isBuffer(req.body)
    ? req.body
    : Buffer.from(typeof req.body === 'string' ? req.body : '');
  const signature =
    (req.headers['stripe-signature'] as string | undefined) ??
    (req.headers['x-signature'] as string | undefined) ??
    '';
  try {
    const event = await provider.handleWebhook(new Uint8Array(rawBody), signature);
    const outcome = await applyWebhookEvent(event);
    req.log.info(
      { provider: provider.key, eventId: event.eventId, type: event.type, outcome },
      'webhook',
    );
    res.status(200).json({ received: true, outcome });
  } catch (error) {
    if (error instanceof NotConfiguredError) {
      res.status(503).json({ error: 'NOT_CONFIGURED' });
      return;
    }
    // Signature failures and malformed payloads → 400 so the provider retries only on our 5xx.
    req.log.warn({ err: error, provider: provider.key }, 'webhook rejected');
    res.status(400).json({ error: 'INVALID_WEBHOOK' });
  }
});
