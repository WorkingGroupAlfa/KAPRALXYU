import { hasLocale } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import { routing, type Locale } from '@/i18n/routing';
import { getPageBySlug } from '@/lib/content/pages';
import { ogCard, OG_CONTENT_TYPE, OG_SIZE } from '@/lib/og/render';

export const revalidate = 3600;
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = 'Terra Energia';

/** Guide OG image: title + excerpt. */
export default async function Image({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: requested, slug } = await params;
  const locale: Locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;
  const page = await getPageBySlug(slug, locale, 'GUIDE');
  const t = await getTranslations({ locale, namespace: 'guides' });
  return ogCard({
    locale,
    eyebrow: t('title'),
    title: page?.title ?? 'Terra Energia',
    subtitle: page?.excerpt ?? undefined,
  });
}
