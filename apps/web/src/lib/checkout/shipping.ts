import 'server-only';
import { unstable_cache } from 'next/cache';
import type { AppLocale } from '@karpan/shared';
import { prisma } from '@/lib/db';
import { cacheTags, REVALIDATE_SECONDS } from '@/lib/cache';
import type { CartDto } from '@/lib/cart/queries';

/**
 * Shipping options for a cart: methods filtered by what the cart physically needs
 * (pallet for outdoor units, parcel/pickup point for accessories, installation visit when our
 * installation was chosen), priced by weight tier and free-above threshold.
 */

export interface ShippingOptionDto {
  key: string;
  fulfillmentKind: 'PARCEL' | 'PALLET' | 'PICKUP' | 'SERVICE_VISIT';
  name: string;
  description: string | null;
  priceCents: number;
  minLeadDays: number;
  maxLeadDays: number;
  freeAboveCents: number | null;
  requiresPickupPoint: boolean;
}

export const loadShippingMethods = unstable_cache(
  async () =>
    prisma.shippingMethod.findMany({
      where: { isActive: true },
      include: { rates: true },
      orderBy: { sortOrder: 'asc' },
    }),
  ['shipping-methods'],
  { revalidate: REVALIDATE_SECONDS, tags: [cacheTags.settings] },
);

function pick(locale: AppLocale, sk: string, en: string, de: string, uk?: string | null): string {
  if (locale === 'en') return en;
  if (locale === 'de') return de;
  // Ukrainian labels are optional in the DB: fall back to English, then Slovak.
  if (locale === 'uk') return uk?.trim() || en || sk;
  return sk;
}

export async function getShippingOptions(
  cart: CartDto,
  locale: AppLocale,
  opts: { installationChosen: boolean; countryCode?: string },
): Promise<ShippingOptionDto[]> {
  const methods = await loadShippingMethods();
  const physical = cart.lines.filter((l) => l.productType !== 'SERVICE');
  const weightGrams = physical.reduce((s, l) => s + l.weightGrams * l.quantity, 0);
  const needsPallet = physical.some((l) => l.fulfillmentKind === 'PALLET');
  const goodsCents = physical.reduce((s, l) => s + l.lineTotalCents, 0);
  const country = opts.countryCode ?? 'SK';
  const options: ShippingOptionDto[] = [];

  for (const m of methods) {
    // Eligibility by cart contents.
    if (m.fulfillmentKind === 'SERVICE_VISIT' && !opts.installationChosen) continue;
    if (m.fulfillmentKind === 'PARCEL' && needsPallet) continue;
    if (m.fulfillmentKind === 'PALLET' && !needsPallet && physical.length > 0) continue;
    if (physical.length === 0 && m.fulfillmentKind !== 'SERVICE_VISIT') continue;

    const rates = m.rates
      .filter((r) => r.countryCode === country)
      .sort((a, b) => (a.maxWeightGrams ?? Infinity) - (b.maxWeightGrams ?? Infinity));
    const tier = rates.find((r) => r.maxWeightGrams === null || weightGrams <= r.maxWeightGrams);
    if (!tier) continue; // too heavy for this method (e.g. pickup point over 10 kg)

    let priceCents = tier.priceCents;
    if (m.freeAboveCents !== null && goodsCents >= m.freeAboveCents) priceCents = 0;
    // FREE_SHIPPING coupon applied on the cart.
    if (cart.coupon?.valid && cart.coupon.freeShipping) priceCents = 0;
    // Pallet delivery is free when our installation is ordered (the team brings the unit).
    if (m.fulfillmentKind === 'PALLET' && opts.installationChosen) priceCents = 0;

    options.push({
      key: m.key,
      fulfillmentKind: m.fulfillmentKind,
      name: pick(locale, m.nameSk, m.nameEn, m.nameDe, m.nameUk),
      description:
        pick(
          locale,
          m.descriptionSk ?? '',
          m.descriptionEn ?? '',
          m.descriptionDe ?? '',
          m.descriptionUk,
        ) || null,
      priceCents,
      minLeadDays: m.minLeadDays,
      maxLeadDays: m.maxLeadDays,
      freeAboveCents: m.freeAboveCents,
      requiresPickupPoint: m.key === 'pickup-point',
    });
  }
  return options;
}
