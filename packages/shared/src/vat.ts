import type { Cents } from './money.js';
import { roundCents } from './money.js';

/**
 * VAT helpers. Rates are stored as basis points (2300 = 23.00 %) on ProductVariant.vatRateBp
 * and in the VatRate table; nothing here hardcodes a national rate at runtime.
 */

/** Slovak standard VAT since 1 Jan 2025. Used only as the seed default. */
export const SK_STANDARD_VAT_BP = 2300;

export function grossFromNet(netCents: Cents, vatRateBp: number): Cents {
  return roundCents(netCents * (1 + vatRateBp / 10_000));
}

export function netFromGross(grossCents: Cents, vatRateBp: number): Cents {
  return roundCents(grossCents / (1 + vatRateBp / 10_000));
}

export function vatFromGross(grossCents: Cents, vatRateBp: number): Cents {
  return grossCents - netFromGross(grossCents, vatRateBp);
}

export interface VatLine {
  vatRateBp: number;
  baseCents: Cents;
  vatCents: Cents;
}

/**
 * Aggregates gross line totals into a per-rate breakdown (rate -> base -> VAT).
 * Stored on Order.vatBreakdown and shown in cart/checkout.
 */
export function buildVatBreakdown(
  lines: ReadonlyArray<{ grossCents: Cents; vatRateBp: number }>,
): VatLine[] {
  const byRate = new Map<number, VatLine>();
  for (const line of lines) {
    const existing = byRate.get(line.vatRateBp) ?? {
      vatRateBp: line.vatRateBp,
      baseCents: 0,
      vatCents: 0,
    };
    const base = netFromGross(line.grossCents, line.vatRateBp);
    existing.baseCents += base;
    existing.vatCents += line.grossCents - base;
    byRate.set(line.vatRateBp, existing);
  }
  return [...byRate.values()].sort((a, b) => b.vatRateBp - a.vatRateBp);
}

/** Formats basis points as a percentage label, e.g. 2300 -> "23 %". */
export function formatVatRate(vatRateBp: number): string {
  const pct = vatRateBp / 100;
  return `${Number.isInteger(pct) ? pct : pct.toFixed(1)} %`;
}
