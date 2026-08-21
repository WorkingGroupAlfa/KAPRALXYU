import { z } from 'zod';
import { LOCALES } from '../locale.js';

export const localeSchema = z.enum(LOCALES);

/** Slovak/international phone: optional +, then digits with spaces/brackets/dashes; 9–15 DIGITS (E.164). */
export const phoneSchema = z
  .string()
  .trim()
  .max(24)
  .regex(/^\+?[0-9 ()-]+$/)
  .refine((v) => {
    const digits = v.replace(/\D/g, '').length;
    return digits >= 9 && digits <= 15;
  }, 'PHONE_DIGITS');

export const emailSchema = z.email().trim().toLowerCase().max(254);

/** Slovak ICO: 8 digits (older 6-digit ones are zero-padded). */
export const icoSchema = z
  .string()
  .trim()
  .regex(/^\d{8}$/);

/** Slovak postal code: "841 04" or "84104". */
export const skPostalCodeSchema = z
  .string()
  .trim()
  .regex(/^\d{3} ?\d{2}$/);

/** Integer cents, non-negative. */
export const centsSchema = z.number().int().nonnegative();

/** ISO 3166-1 alpha-2, uppercase. */
export const countryCodeSchema = z.string().length(2).toUpperCase();
