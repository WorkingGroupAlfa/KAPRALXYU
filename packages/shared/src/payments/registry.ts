import { BankTransferProvider, type BankTransferConfig } from './bank-transfer.js';
import { CashOnDeliveryProvider, type CodConfig } from './cod.js';
import { ComgateProvider, type ComgateConfig } from './comgate.js';
import type { PaymentProvider } from './provider.js';
import { StripeProvider, type StripeConfig } from './stripe.js';

/** All providers behind one registry; checkout and webhooks resolve providers by key. */
export interface PaymentRegistryConfig {
  stripe: StripeConfig;
  bankTransfer: BankTransferConfig;
  cod: CodConfig;
  comgate: ComgateConfig;
}

export interface PaymentRegistry {
  stripe: StripeProvider;
  bankTransfer: BankTransferProvider;
  cod: CashOnDeliveryProvider;
  comgate: ComgateProvider;
  byKey(key: string): PaymentProvider | undefined;
}

export function createPaymentRegistry(config: PaymentRegistryConfig): PaymentRegistry {
  const stripe = new StripeProvider(config.stripe);
  const bankTransfer = new BankTransferProvider(config.bankTransfer);
  const cod = new CashOnDeliveryProvider(config.cod);
  const comgate = new ComgateProvider(config.comgate);
  const all: PaymentProvider[] = [stripe, bankTransfer, cod, comgate];
  return { stripe, bankTransfer, cod, comgate, byKey: (key) => all.find((p) => p.key === key) };
}
