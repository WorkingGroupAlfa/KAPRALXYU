import type { Metadata } from 'next';
import { LOCALE_TAGS, type AppLocale } from '@karpan/shared';
import { getPathname } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { siteUrl } from '@/lib/site';

type PathnameArg = Parameters<typeof getPathname>[0]['href'];

/**
 * Builds canonical + hreflang alternates for a route that exists in every locale.
 * hreflang keys: sk-SK, en, de-DE and x-default -> sk. Symmetric by construction because
 * every page calls this with the same href object.
 */
export function buildAlternates(
  href: PathnameArg,
  currentLocale: AppLocale,
): Metadata['alternates'] {
  const languages: Record<string, string> = {};
  for (const locale of routing.locales) {
    const path = getPathname({ href, locale });
    languages[LOCALE_TAGS[locale]] = `${siteUrl}${path}`;
  }
  languages['x-default'] = `${siteUrl}${getPathname({ href, locale: routing.defaultLocale })}`;
  return {
    canonical: `${siteUrl}${getPathname({ href, locale: currentLocale })}`,
    languages,
  };
}

/**
 * Same, but for entities whose slug differs per locale and is looked up in the DB
 * (categories, products, guides). Pass only the locales that actually have a translation:
 * a missing translation must not produce a hreflang link to a 404.
 */
export function buildEntityAlternates(
  pathsByLocale: Partial<Record<AppLocale, string>>,
  currentLocale: AppLocale,
): Metadata['alternates'] {
  const languages: Record<string, string> = {};
  for (const locale of routing.locales) {
    const path = pathsByLocale[locale];
    if (path) languages[LOCALE_TAGS[locale]] = `${siteUrl}${path}`;
  }
  const defaultPath = pathsByLocale[routing.defaultLocale];
  if (defaultPath) languages['x-default'] = `${siteUrl}${defaultPath}`;
  const current = pathsByLocale[currentLocale];
  return {
    canonical: current ? `${siteUrl}${current}` : undefined,
    languages,
  };
}
