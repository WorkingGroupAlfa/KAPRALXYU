import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import type { Locale } from '@/i18n/routing';
import { isProduction } from '@/lib/site';
import { UiKitDemo } from './ui-kit-demo';

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

/** Internal component gallery for keyboard/a11y checks. Not available in production. */
export default async function UiKitPage({ params }: { params: Promise<{ locale: Locale }> }) {
  if (isProduction) notFound();
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('uiKit');
  return (
    <section className="container-content py-12">
      <p className="eyebrow">Terra Energia UI</p>
      <h1 className="mt-2">{t('title')}</h1>
      <p className="mt-3 max-w-[40rem] text-steel">{t('intro')}</p>
      <UiKitDemo />
    </section>
  );
}
