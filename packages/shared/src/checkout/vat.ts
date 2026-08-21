import type { Cents } from '../money.js';
import { roundCents } from '../money.js';
import { netFromGross } from '../vat.js';

/**
 * VAT resolution for a checkout line under EU rules:
 *  - domestic (SK): the variant's own rate
 *  - EU consumer, shipping abroad: destination-country rate (OSS) when a VatRate row exists,
 *    else the domestic rate (seller under the OSS threshold)
 *  - EU business with a validated VAT number outside SK: reverse charge (0 %, note on invoice)
 * Prices are stored gross (SK VAT included); for other rates the net price stays constant and
 * the gross is recomputed, which is how Slovak shops handle OSS pricing.
 */

export const EU_COUNTRIES = new Set([
  'AT',
  'BE',
  'BG',
  'HR',
  'CY',
  'CZ',
  'DK',
  'EE',
  'FI',
  'FR',
  'DE',
  'GR',
  'HU',
  'IE',
  'IT',
  'LV',
  'LT',
  'LU',
  'MT',
  'NL',
  'PL',
  'PT',
  'RO',
  'SK',
  'SI',
  'ES',
  'SE',
]);

export interface VatContext {
  homeCountry: string; // 'SK'
  shipToCountry: string;
  isBusiness: boolean;
  vatNumberValidated: boolean;
  /** Destination standard rate lookup (basis points) from VatRate; undefined = not configured. */
  destinationStandardRateBp: number | undefined;
}

export interface VatResolution {
  mode: 'DOMESTIC' | 'OSS' | 'REVERSE_CHARGE';
  /** Maps the variant's home rate to the rate to apply. */
  rateFor: (homeRateBp: number) => number;
}

export function resolveVat(ctx: VatContext): VatResolution {
  const abroad = ctx.shipToCountry !== ctx.homeCountry;
  if (abroad && EU_COUNTRIES.has(ctx.shipToCountry) && ctx.isBusiness && ctx.vatNumberValidated) {
    return { mode: 'REVERSE_CHARGE', rateFor: () => 0 };
  }
  if (
    abroad &&
    EU_COUNTRIES.has(ctx.shipToCountry) &&
    ctx.destinationStandardRateBp !== undefined
  ) {
    const dest = ctx.destinationStandardRateBp;
    return { mode: 'OSS', rateFor: () => dest };
  }
  return { mode: 'DOMESTIC', rateFor: (home) => home };
}

/** Re-prices a gross (home-VAT) amount to another rate keeping the net constant. */
export function repriceGross(
  homeGrossCents: Cents,
  homeRateBp: number,
  targetRateBp: number,
): Cents {
  if (homeRateBp === targetRateBp) return homeGrossCents;
  const net = netFromGross(homeGrossCents, homeRateBp);
  return roundCents(net * (1 + targetRateBp / 10_000));
}
