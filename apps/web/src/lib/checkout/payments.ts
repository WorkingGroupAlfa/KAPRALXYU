import 'server-only';
import { createPaymentRegistry, type PaymentRegistry } from '@karpan/shared';
import { getSettings } from '@/lib/settings';

/** Payment providers built from ENV + admin settings (COD fee/limit). Server-only. */

let registry: PaymentRegistry | null = null;
let registrySignature = '';

function int(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isInteger(value) ? value : fallback;
}

export async function getPaymentRegistry(): Promise<PaymentRegistry> {
  const settings = await getSettings();
  const codFee = int(settings['checkout.codFeeCents'], Number(process.env.COD_FEE_CENTS ?? 290));
  const codMax = int(
    settings['checkout.codMaxTotalCents'],
    Number(process.env.COD_MAX_TOTAL_CENTS ?? 200_000),
  );
  const signature = `${codFee}:${codMax}:${process.env.STRIPE_SECRET_KEY ? 1 : 0}:${process.env.BANK_IBAN ?? ''}:${process.env.COMGATE_MERCHANT_ID ?? ''}`;
  if (!registry || registrySignature !== signature) {
    registry = createPaymentRegistry({
      stripe: {
        secretKey: process.env.STRIPE_SECRET_KEY || undefined,
        webhookSecret: process.env.STRIPE_WEBHOOK_SECRET || undefined,
      },
      bankTransfer: {
        iban: process.env.BANK_IBAN || undefined,
        bic: process.env.BANK_BIC || undefined,
        accountHolder: process.env.BANK_ACCOUNT_HOLDER || undefined,
        dueDays: Number(process.env.BANK_TRANSFER_DUE_DAYS ?? 5),
      },
      cod: { feeCents: codFee, maxTotalCents: codMax },
      comgate: {
        merchantId: process.env.COMGATE_MERCHANT_ID || undefined,
        secret: process.env.COMGATE_SECRET || undefined,
        testMode: (process.env.COMGATE_TEST_MODE ?? 'true') !== 'false',
      },
    });
    registrySignature = signature;
  }
  return registry;
}

export interface PaymentOptionDto {
  provider: 'stripe' | 'bank_transfer' | 'cod' | 'comgate';
  methodKind: 'CARD' | 'BANK_TRANSFER' | 'COD' | 'BANK_REDIRECT';
  feeCents: number;
  available: boolean;
  /** Reason key when unavailable (shown to the customer). */
  reason?: 'limit' | 'not_configured';
}

/** Which payment options to offer for a given order total (before payment fee). */
export async function getPaymentOptions(orderTotalCents: number): Promise<PaymentOptionDto[]> {
  const r = await getPaymentRegistry();
  const options: PaymentOptionDto[] = [];
  if (r.stripe.isConfigured)
    options.push({ provider: 'stripe', methodKind: 'CARD', feeCents: 0, available: true });
  if (r.comgate.isConfigured)
    options.push({
      provider: 'comgate',
      methodKind: 'BANK_REDIRECT',
      feeCents: 0,
      available: true,
    });
  if (r.bankTransfer.isConfigured)
    options.push({
      provider: 'bank_transfer',
      methodKind: 'BANK_TRANSFER',
      feeCents: 0,
      available: true,
    });
  const codOk = r.cod.isAvailableFor(orderTotalCents);
  options.push({
    provider: 'cod',
    methodKind: 'COD',
    feeCents: r.cod.config.feeCents,
    available: codOk,
    reason: codOk ? undefined : 'limit',
  });
  return options;
}

export const stripePublishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? '';
