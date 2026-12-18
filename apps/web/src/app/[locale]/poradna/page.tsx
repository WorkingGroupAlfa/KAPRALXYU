import { FastLink } from '@/components/ui/fast-link';
import type { Metadata } from 'next';
import { ArrowRight } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { getPathname } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { listGuides } from '@/lib/content/pages';
import { buildAlternates } from '@/lib/seo/alternates';
import { breadcrumbJsonLd } from '@/lib/seo/jsonld';
import { Breadcrumbs } from '@/components/catalog/breadcrumbs';
import { JsonLd } from '@/components/seo/json-ld';

// ISR: segment config must be a literal (Next.js static analysis).
export const revalidate = 3600;

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'guides' });
  return {
    title: t('title'),
    description: t('metaDescription'),
    alternates: buildAlternates('/poradna', locale),
  };
}

export default async function GuidesPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('guides');
  const tc = await getTranslations('common');
  const guides = await listGuides(locale);
  const crumbs = [
    { name: tc('home'), href: getPathname({ href: '/', locale }) },
    { name: t('title'), href: getPathname({ href: '/poradna', locale }) },
  ];
  return (
    <div className="container-content page-gap">
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <Breadcrumbs items={crumbs} />
      <h1 className="mt-4">{t('title')}</h1>
      <p className="mt-3 max-w-[40rem] text-lg text-steel">{t('intro')}</p>
      <ul className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {guides.map((g) => (
          <li key={g.id}>
            <FastLink
              href={g.href}
              className="flex h-full flex-col gap-3 rounded border border-border bg-paper p-5 group card-lift no-underline"
            >
              <span className="title-fill font-display text-lg font-semibold leading-snug">
                {g.title}
              </span>
              {g.excerpt ? <span className="text-sm text-steel">{g.excerpt}</span> : null}
              <span className="title-fill mt-auto flex items-center gap-1 text-sm font-semibold">
                {t('read')}
                <ArrowRight className="size-4" aria-hidden="true" strokeWidth={1.5} />
              </span>
            </FastLink>
          </li>
        ))}
      </ul>
    </div>
  );
}
