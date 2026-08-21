import { NotConfiguredError } from '../errors.js';
import type { Cents } from '../money.js';
import type {
  CreatePaymentInput,
  CreatePaymentResult,
  PaymentMethodKind,
  PaymentProvider,
  PaymentStatus,
  RefundResult,
  WebhookEvent,
} from './provider.js';

/**
 * Stripe adapter over the REST API (Payment Intents) using fetch + Web Crypto — no SDK
 * dependency, works in Node and edge runtimes. Card, Apple Pay and Google Pay are enabled
 * through automatic payment methods; the browser side uses Stripe.js Payment Element (iframe),
 * so no card data ever touches our servers.
 */

export interface StripeConfig {
  secretKey: string | undefined;
  webhookSecret: string | undefined;
  /** Base URL override for tests. */
  apiBase?: string;
}

const STRIPE_API = 'https://api.stripe.com';

function toForm(params: Record<string, string | number | boolean | undefined>): URLSearchParams {
  const body = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) body.set(key, String(value));
  }
  return body;
}

async function hmacSha256Hex(secret: string, payload: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(payload));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

interface StripePaymentIntent {
  id: string;
  client_secret: string | null;
  status: string;
  amount: number;
  amount_received?: number;
  metadata?: Record<string, string>;
}

interface StripeCharge {
  id: string;
  payment_intent: string | null;
  amount: number;
  amount_refunded: number;
  refunded: boolean;
}

interface StripeEvent {
  id: string;
  type: string;
  created: number;
  data: { object: StripePaymentIntent | StripeCharge };
}

export class StripeProvider implements PaymentProvider {
  readonly key = 'stripe';
  readonly supportedMethods: readonly PaymentMethodKind[] = ['CARD', 'WALLET'];
  private readonly base: string;

  constructor(private readonly config: StripeConfig) {
    this.base = config.apiBase ?? STRIPE_API;
  }

  get isConfigured(): boolean {
    return Boolean(this.config.secretKey);
  }

  private assertConfigured(): string {
    if (!this.config.secretKey) throw new NotConfiguredError('Stripe', ['STRIPE_SECRET_KEY']);
    return this.config.secretKey;
  }

  private async request<T>(
    method: 'GET' | 'POST',
    path: string,
    body?: URLSearchParams,
    idempotencyKey?: string,
  ): Promise<T> {
    const secret = this.assertConfigured();
    const headers: Record<string, string> = {
      Authorization: `Bearer ${secret}`,
      'Stripe-Version': '2024-06-20',
    };
    if (body) headers['Content-Type'] = 'application/x-www-form-urlencoded';
    if (idempotencyKey) headers['Idempotency-Key'] = idempotencyKey;
    const res = await fetch(`${this.base}${path}`, { method, headers, body: body?.toString() });
    const json = (await res.json()) as T & { error?: { message?: string; type?: string } };
    if (!res.ok) {
      throw new Error(
        `Stripe ${method} ${path} failed: ${json.error?.type ?? res.status} ${json.error?.message ?? ''}`.trim(),
      );
    }
    return json;
  }

  async createPayment(input: CreatePaymentInput): Promise<CreatePaymentResult> {
    const intent = await this.request<StripePaymentIntent>(
      'POST',
      '/v1/payment_intents',
      toForm({
        amount: input.amountCents,
        currency: input.currency.toLowerCase(),
        'automatic_payment_methods[enabled]': true,
        description: `Objednávka ${input.orderNumber}`,
        receipt_email: input.customer.email,
        statement_descriptor_suffix: input.orderNumber.replace(/[^A-Za-z0-9-]/g, '').slice(0, 22),
        'metadata[orderId]': input.orderId,
        'metadata[orderNumber]': input.orderNumber,
        ...(input.metadata
          ? Object.fromEntries(
              Object.entries(input.metadata).map(([k, v]) => [`metadata[${k}]`, v]),
            )
          : {}),
      }),
      input.idempotencyKey,
    );
    if (!intent.client_secret) throw new Error('Stripe returned no client_secret');
    return {
      kind: 'CLIENT_SECRET',
      providerPaymentId: intent.id,
      clientSecret: intent.client_secret,
    };
  }

  /**
   * Verifies `Stripe-Signature` (t=…,v1=…) against the raw body with the endpoint secret
   * (5-minute tolerance) and maps the event to our neutral shape.
   */
  async handleWebhook(rawBody: Uint8Array, signature: string): Promise<WebhookEvent> {
    if (!this.config.webhookSecret)
      throw new NotConfiguredError('Stripe webhook', ['STRIPE_WEBHOOK_SECRET']);
    const parts = Object.fromEntries(
      signature.split(',').map((kv) => {
        const idx = kv.indexOf('=');
        return [kv.slice(0, idx).trim(), kv.slice(idx + 1).trim()];
      }),
    ) as { t?: string; v1?: string };
    if (!parts.t || !parts.v1) throw new Error('Invalid Stripe-Signature header');
    const timestamp = Number(parts.t);
    if (!Number.isFinite(timestamp) || Math.abs(Date.now() / 1000 - timestamp) > 300) {
      throw new Error('Stripe webhook timestamp outside tolerance');
    }
    const payload = new TextDecoder().decode(rawBody);
    const expected = await hmacSha256Hex(this.config.webhookSecret, `${parts.t}.${payload}`);
    const candidates = signature
      .split(',')
      .filter((kv) => kv.trim().startsWith('v1='))
      .map((kv) => kv.trim().slice(3));
    if (!candidates.some((c) => timingSafeEqual(c, expected)))
      throw new Error('Stripe webhook signature mismatch');

    const event = JSON.parse(payload) as StripeEvent;
    const occurredAt = new Date(event.created * 1000);
    switch (event.type) {
      case 'payment_intent.succeeded': {
        const pi = event.data.object as StripePaymentIntent;
        return {
          provider: this.key,
          eventId: event.id,
          providerPaymentId: pi.id,
          type: 'PAYMENT_SUCCEEDED',
          amountCents: pi.amount_received ?? pi.amount,
          rawPayload: event,
          occurredAt,
        };
      }
      case 'payment_intent.payment_failed': {
        const pi = event.data.object as StripePaymentIntent;
        return {
          provider: this.key,
          eventId: event.id,
          providerPaymentId: pi.id,
          type: 'PAYMENT_FAILED',
          amountCents: pi.amount,
          rawPayload: event,
          occurredAt,
        };
      }
      case 'charge.refunded': {
        const charge = event.data.object as StripeCharge;
        const full = charge.refunded || charge.amount_refunded >= charge.amount;
        return {
          provider: this.key,
          eventId: event.id,
          providerPaymentId: charge.payment_intent ?? charge.id,
          type: full ? 'REFUNDED' : 'PARTIALLY_REFUNDED',
          amountCents: charge.amount_refunded,
          rawPayload: event,
          occurredAt,
        };
      }
      default: {
        const obj = event.data.object as { id: string; payment_intent?: string | null };
        return {
          provider: this.key,
          eventId: event.id,
          providerPaymentId: obj.payment_intent ?? obj.id,
          type: 'IGNORED',
          rawPayload: event,
          occurredAt,
        };
      }
    }
  }

  async refund(paymentId: string, amountCents: Cents): Promise<RefundResult> {
    const refund = await this.request<{ id: string; amount: number; status: string }>(
      'POST',
      '/v1/refunds',
      toForm({ payment_intent: paymentId, amount: amountCents }),
      `refund:${paymentId}:${amountCents}`,
    );
    return {
      providerRefundId: refund.id,
      amountCents: refund.amount,
      status:
        refund.status === 'succeeded'
          ? 'SUCCEEDED'
          : refund.status === 'failed'
            ? 'FAILED'
            : 'PENDING',
    };
  }

  /** Client secret for re-mounting the Payment Element (e.g. after a page refresh). */
  async getClientSecret(paymentId: string): Promise<string | null> {
    const intent = await this.request<StripePaymentIntent>(
      'GET',
      `/v1/payment_intents/${encodeURIComponent(paymentId)}`,
    );
    return intent.client_secret;
  }

  async getStatus(paymentId: string): Promise<PaymentStatus> {
    const intent = await this.request<StripePaymentIntent>(
      'GET',
      `/v1/payment_intents/${encodeURIComponent(paymentId)}`,
    );
    switch (intent.status) {
      case 'succeeded':
        return 'PAID';
      case 'requires_capture':
        return 'AUTHORIZED';
      case 'canceled':
        return 'FAILED';
      default:
        return 'INITIATED';
    }
  }
}
