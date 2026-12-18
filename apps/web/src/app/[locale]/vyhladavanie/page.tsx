import { FastLink } from '@/components/ui/fast-link';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { getPathname } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { search } from '@/lib/catalog/search';
import { buildAlternates } from '@/lib/seo/alternates';
import { ProductCard } from '@/components/catalog/product-card';
import { SearchBox } from '@/components/layout/search-box';

type Props = {
  params: Promise<{ locale: Locale }>;
  searchParams: Promise<{ q?: string | string[] }>;
};

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { locale } = await params;
  const { q } = await searchParams;
  const query = Array.isArray(q) ? q[0] : q;
  const t = await getTranslations({ locale, namespace: 'search' });
  return {
    title: query ? t('titleFor', { query }) : t('title'),
    robots: { index: false, follow: true },
    alternates: buildAlternates('/vyhladavanie', locale),
  };
}

export default async function SearchPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const { q } = await searchParams;
  const query = (Array.isArray(q) ? q[0] : q)?.trim() ?? '';
  const t = await getTranslations('search');
  const results = query.length >= 2 ? await search(query, locale) : null;

  return (
    <div className="container-content page-gap">
      <h1>{query ? t('titleFor', { query }) : t('title')}</h1>
      <div className="mt-6 max-w-xl">
        <SearchBox />
      </div>

      {!results ? (
        <p className="mt-8 text-steel">{t('hint')}</p>
      ) : (
        <>
          {results.categories.length || results.guides.length ? (
            <div className="mt-8 flex flex-wrap gap-2">
              {[...results.categories, ...results.guides].map((s) => (
                <FastLink
                  key={`${s.kind}-${s.id}`}
                  href={s.href}
                  className="inline-flex h-10 items-center gap-2 rounded border border-border-strong bg-paper px-3 text-sm no-underline press-box"
                >
                  <span className="eyebrow">{t(`kind.${s.kind}`)}</span>
                  <span className="font-semibold">{s.title}</span>
                </FastLink>
              ))}
            </div>
          ) : null}
          <p className="mt-8 text-sm text-steel" aria-live="polite">
            {t('results', { count: results.products.length })}
          </p>
          {results.products.length ? (
            <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {results.products.map((p, i) => (
                <li key={p.id}>
                  <ProductCard headingLevel="h2" product={p} priority={i < 4} className="h-full" />
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-6 max-w-[40rem] rounded border border-border bg-paper p-6">
              <p className="font-semibold">{t('empty.title')}</p>
              <p className="mt-2 text-steel">{t('empty.body')}</p>
              <FastLink
                href={getPathname({ href: '/katalog', locale })}
                className="link-fill mt-4 inline-block font-semibold"
              >
                {t('empty.cta')}
              </FastLink>
            </div>
          )}
        </>
      )}
    </div>
  );
}
