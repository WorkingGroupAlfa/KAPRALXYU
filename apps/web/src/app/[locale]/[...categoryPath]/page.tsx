import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound, permanentRedirect, redirect } from 'next/navigation';
import { getPathname } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { prisma } from '@/lib/db';
import {
  facetQueryOf,
  hasActiveFilters,
  parseFilters,
  serializeFilters,
  type RawSearchParams,
} from '@/lib/catalog/filters';
import { listCategoryProducts } from '@/lib/catalog/products';
import { categoryHref, getCategoryTrail, resolveCategoryPath } from '@/lib/catalog/tree';
import { getCategoryFaq, getLandingFacet } from '@/lib/content/pages';
import { buildEntityAlternates } from '@/lib/seo/alternates';
import { breadcrumbJsonLd, faqJsonLd } from '@/lib/seo/jsonld';
import { siteUrl } from '@/lib/site';
import { Breadcrumbs } from '@/components/catalog/breadcrumbs';
import { FaqAccordion } from '@/components/catalog/faq-accordion';
import { RelatedGuides } from '@/components/content/related-guides';
import { listGuidesForCategories } from '@/lib/content/pages';
import { Filters, SortSelect } from '@/components/catalog/filters';
import { Pagination } from '@/components/catalog/pagination';
import { ProductCard } from '@/components/catalog/product-card';
import { AlternateLinksProvider } from '@/components/layout/alternate-links';
import { JsonLd } from '@/components/seo/json-ld';
import { CollapsibleIntro } from '@/components/catalog/collapsible-intro';
import { Banners } from '@/components/marketing/banners';
import { LOCALES } from '@karpan/shared';

// ISR: segment config must be a literal (Next.js static analysis).
export const revalidate = 3600;

type Props = {
  params: Promise<{ locale: Locale; categoryPath: string[] }>;
  searchParams: Promise<RawSearchParams>;
};

async function resolveOrRedirect(segments: string[], locale: Locale) {
  const category = await resolveCategoryPath(segments, locale);
  if (category) return category;
  // Redirect table: legacy URLs → new paths (301 by default).
  const path = `/${segments.join('/')}`;
  const fromPath = locale === 'sk' ? path : `/${locale}${path}`;
  const rule = await prisma.redirect.findFirst({ where: { fromPath, isActive: true } });
  if (rule && /^\/(?!\/)/.test(rule.toPath)) {
    if (rule.statusCode === 302) redirect(rule.toPath);
    permanentRedirect(rule.toPath);
  }
  notFound();
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { locale, categoryPath } = await params;
  const category = await resolveOrRedirect(categoryPath, locale);
  const tr = category.translations[locale];
  const filters = parseFilters(await searchParams);
  const facetQuery = facetQueryOf(filters);
  const facet = facetQuery ? await getLandingFacet(category.id, facetQuery, locale) : null;
  const paths: Partial<Record<Locale, string>> = {};
  for (const l of LOCALES) {
    const href = categoryHref(category, l);
    if (href) paths[l] = href;
  }
  const currentPath = paths[locale] ?? '/';
  // Filtered listings are noindex/follow unless the combination has its own LandingFacet copy;
  // pagination is canonical to itself (page N), never to page 1.
  const filtered = hasActiveFilters(filters);
  const isIndexable = !filtered || facet !== null;
  const canonicalPath = facet
    ? `${currentPath}${serializeFilters(filters)}`
    : `${currentPath}${filters.page > 1 ? `?page=${filters.page}` : ''}`;
  const alternates = buildEntityAlternates(paths, locale);

  return {
    title: facet?.title ?? tr?.metaTitle ?? tr?.name,
    description: facet?.metaDescription ?? tr?.metaDescription ?? undefined,
    alternates: { ...alternates, canonical: `${siteUrl}${canonicalPath}` },
    robots: isIndexable ? { index: true, follow: true } : { index: false, follow: true },
    openGraph: {
      title: facet?.title ?? tr?.metaTitle ?? tr?.name,
      description: tr?.metaDescription ?? undefined,
      type: 'website',
      locale,
      images: [
        {
          url: `${siteUrl}/api/og/category?locale=${locale}&path=${encodeURIComponent(categoryPath.join('/'))}`,
          width: 1200,
          height: 630,
        },
      ],
    },
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { locale, categoryPath } = await params;
  setRequestLocale(locale);
  const category = await resolveOrRedirect(categoryPath, locale);
  const tr = category.translations[locale];
  if (!tr) notFound();
  const t = await getTranslations('catalog');
  const tc = await getTranslations('common');
  const filters = parseFilters(await searchParams);
  const facetQuery = facetQueryOf(filters);

  const [listing, trail, faq, facet] = await Promise.all([
    listCategoryProducts(category, locale, filters),
    getCategoryTrail(category),
    getCategoryFaq(category.id, locale),
    facetQuery ? getLandingFacet(category.id, facetQuery, locale) : Promise.resolve(null),
  ]);
  // Guides linked to this category or any ancestor (internal linking: category → guide).
  const relatedGuides = await listGuidesForCategories(
    locale,
    trail.map((n) => n.key),
  );

  const home = getPathname({ href: '/', locale });
  const crumbs = [
    { name: tc('home'), href: home },
    { name: t('title'), href: getPathname({ href: '/katalog', locale }) },
    ...trail.map((n) => ({
      name: n.translations[locale]?.name ?? n.key,
      href: categoryHref(n, locale) ?? '#',
    })),
  ];
  const currentHref = categoryHref(category, locale) ?? '/';
  const alternateLinks: Partial<Record<Locale, string>> = {};
  for (const l of LOCALES) {
    const href = categoryHref(category, l);
    if (href) alternateLinks[l] = href;
  }
  const h1 = facet?.h1 ?? tr.h1 ?? tr.name;
  const intro = facet?.introHtml ?? tr.introHtml;
  const hrefFor = (page: number) => `${currentHref}${serializeFilters({ ...filters, page })}`;

  return (
    <AlternateLinksProvider links={alternateLinks}>
      <div className="container-content py-8 md:py-12">
        <JsonLd data={[breadcrumbJsonLd(crumbs), faqJsonLd(faq)]} />
        <Breadcrumbs items={crumbs} />
        <Banners placement="category_top" locale={locale} className="mt-4" />
        <header className="mt-4 max-w-[46rem]">
          <h1>{h1}</h1>
          {intro ? (
            <CollapsibleIntro summary={t('aboutCategory')}>
              <div className="mt-2" dangerouslySetInnerHTML={{ __html: intro }} />
            </CollapsibleIntro>
          ) : null}
        </header>

        {category.children.length > 0 ? (
          <nav aria-label={t('subcategories')} className="mt-8">
            <ul className="flex flex-wrap gap-2">
              {category.children.map((child) => {
                const ct = child.translations[locale];
                const href = categoryHref(child, locale);
                if (!ct || !href) return null;
                return (
                  <li key={child.id}>
                    <a
                      href={href}
                      className="inline-flex h-10 items-center rounded border border-border-strong px-3 text-sm font-semibold no-underline hover:border-ink"
                    >
                      {ct.name}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>
        ) : null}

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-3">
            <Filters filters={filters} facets={listing.facets} total={listing.total} />
          </div>
          <div className="lg:col-span-9">
            <div className="hidden items-center justify-between gap-4 border-b border-border pb-3 lg:flex">
              <p className="text-sm text-steel" aria-live="polite">
                {t('results', { count: listing.total })}
              </p>
              <SortSelect filters={filters} />
            </div>
            <p className="mt-2 text-sm text-steel lg:hidden" aria-live="polite">
              {t('results', { count: listing.total })}
            </p>
            {listing.items.length > 0 ? (
              <ul className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {listing.items.map((p, i) => (
                  <li key={p.id}>
                    <ProductCard
                      headingLevel="h2"
                      product={p}
                      priority={i < 3}
                      className="h-full"
                    />
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-10 rounded border border-border p-8 text-center">
                <p className="mx-auto font-semibold">{t('empty.title')}</p>
                <p className="mx-auto mt-2 text-steel">{t('empty.body')}</p>
                <a href={currentHref} className="mt-4 inline-block font-semibold">
                  {t('filters.reset')}
                </a>
              </div>
            )}
            <Pagination page={listing.page} pageCount={listing.pageCount} hrefFor={hrefFor} />
          </div>
        </div>

        {tr.seoFooterHtml ? (
          <section
            className="mt-16 max-w-[46rem] border-t border-border pt-10 text-steel [&_h2]:mb-3 [&_h2]:mt-8 [&_h2]:text-ink [&_h2:first-child]:mt-0 [&_p]:mt-2"
            aria-label={t('aboutCategory')}
          >
            <div dangerouslySetInnerHTML={{ __html: tr.seoFooterHtml }} />
          </section>
        ) : null}

        {faq.length > 0 ? (
          <div className="mt-16 max-w-[46rem]">
            <FaqAccordion items={faq} title={t('faq')} />
          </div>
        ) : null}

        <RelatedGuides guides={relatedGuides} className="mt-16" />
      </div>
    </AlternateLinksProvider>
  );
}
