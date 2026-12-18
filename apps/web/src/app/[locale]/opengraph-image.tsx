import { hasLocale } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import { routing, type Locale } from '@/i18n/routing';
import { ogCard, OG_CONTENT_TYPE, OG_SIZE } from '@/lib/og/render';

export const revalidate = 86400;
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = 'Terra Energia';

/** Default Open Graph image for the home page and any route without its own image. */
export default async function Image({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: requested } = await params;
  const locale: Locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;
  const t = await getTranslations({ locale, namespace: 'home' });
  return ogCard({ locale, title: `${t('hero.line1')} ${t('hero.line2')}`, subtitle: t('heroSubtitle') });
}
