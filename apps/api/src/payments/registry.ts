import { createPaymentRegistry, type PaymentRegistry } from '@karpan/shared';
import { env } from '../env.js';

/** Payment providers for the api side (webhooks, refunds, status polls). */
export const payments: PaymentRegistry = createPaymentRegistry({
  stripe: {
    secretKey: env.STRIPE_SECRET_KEY || undefined,
    webhookSecret: env.STRIPE_WEBHOOK_SECRET || undefined,
  },
  bankTransfer: {
    iban: env.BANK_IBAN || undefined,
    bic: env.BANK_BIC || undefined,
    accountHolder: env.BANK_ACCOUNT_HOLDER || undefined,
    dueDays: env.BANK_TRANSFER_DUE_DAYS,
  },
  cod: { feeCents: env.COD_FEE_CENTS, maxTotalCents: env.COD_MAX_TOTAL_CENTS },
  comgate: {
    merchantId: env.COMGATE_MERCHANT_ID || undefined,
    secret: env.COMGATE_SECRET || undefined,
    testMode: env.COMGATE_TEST_MODE !== 'false',
  },
});
