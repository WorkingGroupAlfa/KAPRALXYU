import { legalDe } from './legal-de.js';
import { legalEn } from './legal-en.js';
import { legalSk } from './legal-sk.js';
import { legalUk } from './legal-uk.js';

/**
 * Legal pages (Page.template = LEGAL). Keys are stable identifiers used by the storefront routes;
 * slugs per locale MUST match apps/web/src/i18n/routing.ts pathnames (they feed hreflang + links).
 * Body HTML uses {{tokens}} for seller identity and <!-- slot:x --> for live components.
 */
export const LEGAL_KEYS = [
  'terms',
  'privacy',
  'complaints',
  'shipping',
  'withdrawal',
  'cookies',
  'accessibility',
  'disputes',
] as const;
export type LegalKey = (typeof LEGAL_KEYS)[number];

export interface LegalTranslation {
  title: string;
  slug: string;
  excerpt: string;
  bodyHtml: string;
  metaTitle: string;
  metaDescription: string;
}
export type LegalTexts = Record<LegalKey, LegalTranslation>;

export interface SeedLegalPage {
  key: string;
  translations: Record<'sk' | 'en' | 'de' | 'uk', LegalTranslation>;
}

export const legalPages: SeedLegalPage[] = LEGAL_KEYS.map((k) => ({
  key: `legal-${k}`,
  translations: { sk: legalSk[k], en: legalEn[k], de: legalDe[k], uk: legalUk[k] },
}));
