/**
 * Locale constants shared by web, api and db seed.
 * The DB enum is uppercase (SK/EN/DE/UK); URL and next-intl locales are lowercase.
 */
export const LOCALES = ['sk', 'en', 'de', 'uk'] as const;
export type AppLocale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: AppLocale = 'sk';

/** BCP-47 tags used for hreflang, Intl.* and <html lang>. */
export const LOCALE_TAGS: Record<AppLocale, string> = {
  sk: 'sk-SK',
  en: 'en',
  de: 'de-DE',
  uk: 'uk-UA',
};

export function isAppLocale(value: unknown): value is AppLocale {
  return typeof value === 'string' && (LOCALES as readonly string[]).includes(value);
}

export type DbLocale = 'SK' | 'EN' | 'DE' | 'UK';

/** Maps a URL locale to the Prisma `Locale` enum value. */
export function toDbLocale(locale: AppLocale): DbLocale {
  return locale.toUpperCase() as DbLocale;
}

/** Maps a Prisma `Locale` enum value to the URL locale. */
export function fromDbLocale(locale: DbLocale): AppLocale {
  return locale.toLowerCase() as AppLocale;
}
