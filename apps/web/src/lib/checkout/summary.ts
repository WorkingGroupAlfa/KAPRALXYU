import 'server-only';
import type { AppLocale } from '@karpan/shared';
import { unstable_cache } from '@/lib/data-cache';
import type { InstallationInput } from '@karpan/shared';
import { getCart, type CartDto } from '@/lib/cart/queries';
import { prisma } from '@/lib/db';
import { cacheTags, REVALIDATE_SECONDS } from '@/lib/cache';
import { getInstallationTariff } from '@/lib/settings';
import { getPaymentOptions, type PaymentOptionDto } from './payments';
import { getShippingOptions, type ShippingOptionDto } from './shipping';

/**
 * Everything the checkout page needs to render server-side: cart, shipping/payment options
 * for the default state, installation tariff (for the client-side quote preview).
 */
export interface CheckoutBootstrap {
  cart: CartDto;
  shippingOptions: ShippingOptionDto[];
  shippingOptionsWithInstallation: ShippingOptionDto[];
  paymentOptions: PaymentOptionDto[];
  installationService: { variantId: string; name: string; sku: string } | null;
  /** Configuration chosen on the product page (pipe length, floor, pump) — preselected in the checkout. */
  installationConfig: InstallationInput | null;
  tariff: Awaited<ReturnType<typeof getInstallationTariff>>;
  /** Standard domestic VAT rate (bp) for shipping / payment fee lines in the client preview. */
  standardVatRateBp: number;
  /** VAT rate of the installation service line (bp). */
  installationVatRateBp: number;
}

/** Current SK standard VAT rate from the VatRate table (seeded 2300), cached. */
export const getStandardVatRateBp = unstable_cache(
  async (): Promise<number> => {
    const row = await prisma.vatRate.findFirst({
      where: { countryCode: 'SK', kind: 'STANDARD', validFrom: { lte: new Date() } },
      orderBy: { validFrom: 'desc' },
    });
    return row?.rateBp ?? 2300;
  },
  ['vat-standard-sk'],
  { revalidate: REVALIDATE_SECONDS, tags: [cacheTags.settings] },
);

function parseInstallationConfig(raw: unknown): InstallationInput | null {
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as Record<string, unknown>;
  const pipe = Number(o.pipeLengthM);
  const floor = String(o.floor ?? '');
  if (![3, 5, 7, 10, 15].includes(pipe) || !['0', '1', '2', '3', '4+'].includes(floor)) return null;
  return {
    pipeLengthM: pipe as InstallationInput['pipeLengthM'],
    floor: floor as InstallationInput['floor'],
    condensatePump: Boolean(o.condensatePump),
  };
}

export async function getCheckoutBootstrap(locale: AppLocale): Promise<CheckoutBootstrap | null> {
  const cart = await getCart(locale);
  if (!cart || cart.lines.length === 0) return null;
  const [
    shippingOptions,
    shippingOptionsWithInstallation,
    paymentOptions,
    tariff,
    standardVatRateBp,
  ] = await Promise.all([
    getShippingOptions(cart, locale, { installationChosen: false }),
    getShippingOptions(cart, locale, { installationChosen: true }),
    getPaymentOptions(cart.subtotalCents),
    getInstallationTariff(),
    getStandardVatRateBp(),
  ]);
  const existingService = cart.lines.find((l) => l.isService);
  return {
    cart,
    shippingOptions,
    shippingOptionsWithInstallation,
    paymentOptions,
    installationService: existingService
      ? {
          variantId: existingService.variantId,
          name: existingService.name,
          sku: existingService.sku,
        }
      : null,
    installationConfig: existingService
      ? parseInstallationConfig(existingService.configuration)
      : null,
    tariff,
    standardVatRateBp,
    installationVatRateBp: existingService?.vatRateBp ?? standardVatRateBp,
  };
}
