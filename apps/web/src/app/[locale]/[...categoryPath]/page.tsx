import { CategoryStory } from '@/components/catalog/category-story';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound, permanentRedirect, redirect } from 'next/navigation';
import { getPathname } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { prisma } from '@/lib/db';
import {
  facetQueryOf,
  filterSegment,
  hasActiveFilters,
  KW_STEPS,
  NOISE_STEPS,
  parseFilters,
  queryFromSegment,
  serializeFilters,
  SORT_OPTIONS,
  type ListingFilters,
} from '@/lib/catalog/filters';
import { listCategoryProducts } from '@/lib/catalog/products';
import {
  categoryHref,
  flattenTree,
  getCategoryTrail,
  getCategoryTree,
  resolveCategoryPath,
} from '@/lib/catalog/tree';
import { getCategoryFaq, getLandingFacet } from '@/lib/content/pages';
import { buildEntityAlternates } from '@/lib/seo/alternates';
import { breadcrumbJsonLd, faqJsonLd } from '@/lib/seo/jsonld';
import { siteUrl } from '@/lib/site';
import { ListingMemory } from '@/components/catalog/listing-memory';
import { Breadcrumbs } from '@/components/catalog/breadcrumbs';
import { FaqAccordion } from '@/components/catalog/faq-accordion';
import { RelatedGuides } from '@/components/content/related-guides';
import { listGuidesForCategories } from '@/lib/content/pages';
import { Filters, SortSelect } from '@/components/catalog/filters';
import { Pagination } from '@/components/catalog/pagination';
import { ProductCard } from '@/components/catalog/product-card';
import { AlternateLinksProvider } from '@/components/layout/alternate-links';
import { FastLink } from '@/components/ui/fast-link';
import { JsonLd } from '@/components/seo/json-ld';
import { Banners } from '@/components/marketing/banners';
import { LOCALES } from '@karpan/shared';

// ISR: segment config must be a literal (Next.js static analysis).
export const revalidate = 3600;

/** Filters most visitors start with; they are built in advance, any other mix on first use. */
const COMMON_FILTERS: Partial<ListingFilters>[] = [
  ...KW_STEPS.map(({ min, max }) => ({ kw: { min, max } })),
  ...NOISE_STEPS.map((noise) => ({ noise })),
  ...SORT_OPTIONS.filter((s) => s !== 'relevance').map((sort) => ({ sort })),
  { inverter: true },
  { wifi: true },
];

/**
 * Every category in every language, its further pages and the common filters are built in advance, so
 * they come from the CDN. No searchParams in this file: reading them would make the page dynamic.
 */
export async function generateStaticParams({
  params,
}: {
  params: { locale: Locale };
}): Promise<Array<{ categoryPath: string[] }>> {
  const { locale } = params;
  try {
    const nodes = flattenTree(await getCategoryTree()).filter((n) => n.isActive);
    const perCategory = await Promise.all(
      nodes.map(async (node) => {
        const path = node.paths[locale]?.split('/').filter(Boolean);
        if (!path) return [];
        const listing = await listCategoryProducts(node, locale, parseFilters({}));
        const variants: Partial<ListingFilters>[] = [];
        for (let page = 2; page <= listing.pageCount; page += 1) variants.push({ page });
        if (listing.pageCount > 1) {
          variants.push(...COMMON_FILTERS);
          variants.push(...listing.facets.brands.map((b) => ({ brand: [b.slug] })));
        }
        return [
          { categoryPath: path },
          ...variants.map((v) => ({
            categoryPath: [...path, filterSegment(serializeFilters(v).slice(1))],
          })),
        ];
      }),
    );
    return perCategory.flat();
  } catch {
    return [];
  }
}

type Props = {
  params: Promise<{ locale: Locale; categoryPath: string[] }>;
};

/** Splits the filters, which the middleware put into the last segment, from the category path. */
function readPath(segments: string[]): { categoryPath: string[]; filters: ListingFilters } {
  const query = queryFromSegment(segments.at(-1));
  return query === null
    ? { categoryPath: segments, filters: parseFilters({}) }
    : {
        categoryPath: segments.slice(0, -1),
        filters: parseFilters(Object.fromEntries(new URLSearchParams(query))),
      };
}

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

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, categoryPath: segments } = await params;
  const { categoryPath, filters } = readPath(segments);
  const category = await resolveOrRedirect(categoryPath, locale);
  const tr = category.translations[locale];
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

export default async function CategoryPage({ params }: Props) {
  const { locale, categoryPath: segments } = await params;
  const { categoryPath, filters } = readPath(segments);
  setRequestLocale(locale);
  const category = await resolveOrRedirect(categoryPath, locale);
  const tr = category.translations[locale];
  if (!tr) notFound();
  const t = await getTranslations('catalog');
  const tc = await getTranslations('common');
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
      <div className="container-content page-gap">
        <JsonLd data={[breadcrumbJsonLd(crumbs), faqJsonLd(faq)]} />
        <ListingMemory path={currentHref} url={hrefFor(listing.page)} />
        <Breadcrumbs items={crumbs} />
        <Banners placement="category_top" locale={locale} className="mt-4" />
        {/* Products first: the category copy lives below the listing (see "aboutCategory"). */}
        <header className="mt-4 max-w-[46rem]">
          <h1>{h1}</h1>
        </header>

        {category.children.length > 0 ? (
          <nav aria-label={t('subcategories')} className="mt-6">
            <ul className="flex flex-wrap gap-2">
              {category.children.map((child) => {
                const ct = child.translations[locale];
                const href = categoryHref(child, locale);
                if (!ct || !href) return null;
                return (
                  <li key={child.id}>
                    <FastLink
                      eager
                      href={href}
                      className="inline-flex h-10 items-center rounded border border-border-strong bg-paper px-3 text-sm font-semibold no-underline press-box"
                    >
                      {ct.name}
                    </FastLink>
                  </li>
                );
              })}
            </ul>
          </nav>
        ) : null}

        <div className="mt-6 grid gap-4 md:mt-8 lg:grid-cols-12 lg:gap-8">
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
            <p className="text-sm text-steel lg:hidden" aria-live="polite">
              {t('results', { count: listing.total })}
            </p>
            {listing.items.length > 0 ? (
              <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:mt-6 xl:grid-cols-3">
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
              <div className="mt-10 rounded border border-border bg-paper p-8 text-center">
                <p className="mx-auto font-semibold">{t('empty.title')}</p>
                <p className="mx-auto mt-2 text-steel">{t('empty.body')}</p>
                <FastLink href={currentHref} className="link-fill mt-4 inline-block font-semibold">
                  {t('filters.reset')}
                </FastLink>
              </div>
            )}
            <Pagination page={listing.page} pageCount={listing.pageCount} hrefFor={hrefFor} />
          </div>
        </div>

        <CategoryStory
          eyebrow={t('aboutCategory')}
          title={h1}
          introHtml={intro}
          seoHtml={tr.seoFooterHtml}
          className="mt-16"
        />

        {faq.length > 0 ? (
          <div className="mt-16">
            <FaqAccordion items={faq} title={t('faq')} split />
          </div>
        ) : null}

        <RelatedGuides guides={relatedGuides} className="mt-16" />
      </div>
    </AlternateLinksProvider>
  );
}
