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
 * Comgate adapter skeleton for Slovak bank buttons (TatraPay, VÚB Platba, SLSP Platba…).
 * The interface is complete; every method throws NotConfiguredError until the merchant
 * contract exists and COMGATE_MERCHANT_ID / COMGATE_SECRET are set. Do not remove or simplify:
 * the checkout hides the option while `isConfigured` is false.
 */
export interface ComgateConfig {
  merchantId: string | undefined;
  secret: string | undefined;
  testMode: boolean;
}

export class ComgateProvider implements PaymentProvider {
  readonly key = 'comgate';
  readonly supportedMethods: readonly PaymentMethodKind[] = ['BANK_REDIRECT', 'CARD'];

  constructor(private readonly config: ComgateConfig) {}

  get isConfigured(): boolean {
    return Boolean(this.config.merchantId && this.config.secret);
  }

  private missing(): string[] {
    const m: string[] = [];
    if (!this.config.merchantId) m.push('COMGATE_MERCHANT_ID');
    if (!this.config.secret) m.push('COMGATE_SECRET');
    return m;
  }

  async createPayment(_input: CreatePaymentInput): Promise<CreatePaymentResult> {
    // Implementation outline: POST https://payments.comgate.cz/v1.0/create (merchant, price in cents,
    // curr, label, refId = orderNumber, method = ALL or bank code, email, lang, prepareOnly=true)
    // → { transId, redirect } → { kind: 'REDIRECT', providerPaymentId: transId, redirectUrl: redirect }.
    throw new NotConfiguredError('Comgate', this.missing());
  }

  async handleWebhook(_rawBody: Uint8Array, _signature: string): Promise<WebhookEvent> {
    // Implementation outline: form-encoded push (transId, refId, status PAID/CANCELLED/AUTHORIZED, secret)
    // → verify secret → map to PAYMENT_SUCCEEDED / PAYMENT_FAILED.
    throw new NotConfiguredError('Comgate', this.missing());
  }

  async refund(_paymentId: string, _amountCents: Cents): Promise<RefundResult> {
    // Implementation outline: POST /v1.0/refund (transId, amount, curr).
    throw new NotConfiguredError('Comgate', this.missing());
  }

  async getStatus(_paymentId: string): Promise<PaymentStatus> {
    // Implementation outline: POST /v1.0/status (transId) → status mapping.
    throw new NotConfiguredError('Comgate', this.missing());
  }
}
