import type { Cents } from '../money.js';
import type { AppLocale } from '../locale.js';

/**
 * Payment provider abstraction. Every provider (Stripe, bank transfer, COD, Comgate)
 * implements this interface; checkout code never talks to a provider SDK directly.
 * The webhook is the single source of truth for payment status.
 */

export type PaymentMethodKind = 'CARD' | 'WALLET' | 'BANK_REDIRECT' | 'BANK_TRANSFER' | 'COD';

export type PaymentStatus =
  'INITIATED' | 'AUTHORIZED' | 'PAID' | 'FAILED' | 'REFUNDED' | 'PARTIALLY_REFUNDED';

export interface CreatePaymentInput {
  orderId: string;
  /** Human-readable order number (format YY-NNNNNN). Used as variable symbol / statement descriptor. */
  orderNumber: string;
  amountCents: Cents;
  currency: 'EUR';
  locale: AppLocale;
  methodKind: PaymentMethodKind;
  customer: {
    email: string;
    name: string;
    phone?: string;
  };
  /** Absolute URLs the provider should send the customer back to. */
  returnUrl: string;
  cancelUrl: string;
  /** Deterministic key so retries never create a second payment. */
  idempotencyKey: string;
  metadata?: Record<string, string>;
}

export type CreatePaymentResult =
  | {
      /** Customer must be redirected to a hosted page (bank buttons, 3DS fallback). */
      kind: 'REDIRECT';
      providerPaymentId: string;
      redirectUrl: string;
    }
  | {
      /** Client-side SDK finishes the payment (Stripe Payment Element). */
      kind: 'CLIENT_SECRET';
      providerPaymentId: string;
      clientSecret: string;
    }
  | {
      /** No online step. Order waits for manual confirmation (bank transfer, COD). */
      kind: 'OFFLINE';
      providerPaymentId: string;
      instructions: OfflinePaymentInstructions;
    };

export interface OfflinePaymentInstructions {
  iban?: string;
  bic?: string;
  accountHolder?: string;
  variableSymbol?: string;
  amountCents: Cents;
  /** PAY by square payload (SK/CZ QR standard), rendered client- or server-side. */
  payBySquare?: string;
  dueAt?: Date;
  note?: string;
}

export interface WebhookEvent {
  provider: string;
  /** Provider event id, used for idempotency together with Payment.idempotencyKey. */
  eventId: string;
  providerPaymentId: string;
  type: 'PAYMENT_SUCCEEDED' | 'PAYMENT_FAILED' | 'REFUNDED' | 'PARTIALLY_REFUNDED' | 'IGNORED';
  amountCents?: Cents;
  rawPayload: unknown;
  occurredAt: Date;
}

export interface RefundResult {
  providerRefundId: string;
  amountCents: Cents;
  status: 'PENDING' | 'SUCCEEDED' | 'FAILED';
}

export interface PaymentProvider {
  readonly key: string;
  readonly supportedMethods: readonly PaymentMethodKind[];
  createPayment(input: CreatePaymentInput): Promise<CreatePaymentResult>;
  handleWebhook(rawBody: Uint8Array, signature: string): Promise<WebhookEvent>;
  refund(paymentId: string, amountCents: Cents): Promise<RefundResult>;
  getStatus(paymentId: string): Promise<PaymentStatus>;
}
