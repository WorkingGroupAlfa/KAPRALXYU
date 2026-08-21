import type { AppLocale } from './locale.js';
import { LOCALE_TAGS } from './locale.js';

/**
 * All monetary values in the system are integer cents in EUR.
 * These helpers are the only place where cents meet Intl formatting.
 */
export const CURRENCY = 'EUR' as const;

export type Cents = number;

export function assertCents(value: number, label = 'amount'): Cents {
  if (!Number.isInteger(value)) {
    throw new TypeError(`${label} must be an integer number of cents, got ${value}`);
  }
  return value;
}

/** Formats cents as a localized currency string (sk: 1 299,00 EUR-sign, de: 1.299,00, en: 1,299.00). */
export function formatMoney(
  cents: Cents,
  locale: AppLocale,
  options: { minimumFractionDigits?: number; maximumFractionDigits?: number } = {},
): string {
  return new Intl.NumberFormat(LOCALE_TAGS[locale], {
    style: 'currency',
    currency: CURRENCY,
    minimumFractionDigits: options.minimumFractionDigits ?? 2,
    maximumFractionDigits: options.maximumFractionDigits ?? 2,
  }).format(cents / 100);
}

/** Formats a decimal number (kW, dB, kg) with the locale's separators. */
export function formatNumber(
  value: number,
  locale: AppLocale,
  options: Intl.NumberFormatOptions = {},
): string {
  return new Intl.NumberFormat(LOCALE_TAGS[locale], options).format(value);
}

/** Rounds to integer cents, half away from zero. */
export function roundCents(value: number): Cents {
  return Math.sign(value) * Math.round(Math.abs(value));
}

/** Multiplies cents by a ratio expressed in basis points (1 bp = 0.01 %). */
export function applyBasisPoints(cents: Cents, bp: number): Cents {
  return roundCents((cents * bp) / 10_000);
}
