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
 * Cash on delivery (dobierka): a surcharge and a maximum order total (default 2 000 EUR).
 * The order goes straight to processing; payment is collected by the carrier and marked in the admin.
 */
export interface CodConfig {
  feeCents: Cents;
  maxTotalCents: Cents;
}

export const DEFAULT_COD_CONFIG: CodConfig = { feeCents: 290, maxTotalCents: 200_000 };

export class CashOnDeliveryProvider implements PaymentProvider {
  readonly key = 'cod';
  readonly supportedMethods: readonly PaymentMethodKind[] = ['COD'];

  constructor(readonly config: CodConfig = DEFAULT_COD_CONFIG) {}

  /** COD is available only up to the configured order total (excluding the fee itself). */
  isAvailableFor(orderTotalCents: Cents): boolean {
    return orderTotalCents <= this.config.maxTotalCents;
  }

  async createPayment(input: CreatePaymentInput): Promise<CreatePaymentResult> {
    if (!this.isAvailableFor(input.amountCents - this.config.feeCents)) {
      throw new Error(`Cash on delivery not available above ${this.config.maxTotalCents} cents`);
    }
    return {
      kind: 'OFFLINE',
      providerPaymentId: `cod_${input.orderNumber}`,
      instructions: { amountCents: input.amountCents, note: 'cash_on_delivery' },
    };
  }

  async handleWebhook(): Promise<WebhookEvent> {
    throw new Error('Cash on delivery has no webhook');
  }

  async refund(paymentId: string, amountCents: Cents): Promise<RefundResult> {
    return {
      providerRefundId: `manual_${paymentId}_${amountCents}`,
      amountCents,
      status: 'PENDING',
    };
  }

  async getStatus(): Promise<PaymentStatus> {
    return 'INITIATED';
  }
}
