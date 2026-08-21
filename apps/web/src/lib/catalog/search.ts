import { LOCALE_TAGS, toDbLocale, type AppLocale } from '@karpan/shared';
import { Prisma, prisma } from '@/lib/db';
import { getPathname } from '@/i18n/navigation';
import { categoryHref, flattenTree, getCategoryTree } from './tree';
import { getProductCardsByIds, type ProductCardDto } from './products';

/**
 * Search: exact SKU match, then trigram similarity on unaccented name/short description
 * (pg_trgm + unaccent), so "klimatizacia" finds "klimatizácia" and "sensira 35" finds
 * "Sensira+ FTXF35E". Categories and guides are matched on their translated names.
 */

export interface SearchSuggestion {
  kind: 'product' | 'category' | 'guide';
  id: string;
  title: string;
  subtitle: string | null;
  href: string;
}

export interface SearchResults {
  query: string;
  products: ProductCardDto[];
  categories: SearchSuggestion[];
  guides: SearchSuggestion[];
}

/** U+0300–U+036F: combining diacritical marks stripped after NFD normalisation. */
const COMBINING_MARKS = new RegExp(
  `[${String.fromCharCode(0x300)}-${String.fromCharCode(0x36f)}]`,
  'g',
);

function normalize(q: string): string {
  return q.trim().replace(/\s+/g, ' ').slice(0, 80);
}

async function matchProductIds(query: string, locale: AppLocale, limit: number): Promise<string[]> {
  const q = normalize(query);
  if (q.length < 2) return [];
  const db = toDbLocale(locale);

  // 1. SKU / model number match (case-insensitive, ignore dashes and spaces).
  const compact = q.replace(/[\s-]/g, '');
  const skuRows = await prisma.$queryRaw<Array<{ id: string }>>(Prisma.sql`
    SELECT p.id FROM "Product" p
    WHERE p.status = 'ACTIVE'
      AND (replace(replace(upper(p.sku), '-', ''), ' ', '') LIKE ${'%' + compact.toUpperCase() + '%'}
        OR EXISTS (SELECT 1 FROM "ProductVariant" v WHERE v."productId" = p.id AND replace(upper(v.sku), '-', '') LIKE ${'%' + compact.toUpperCase() + '%'}))
    LIMIT ${limit}
  `);
  const ids = skuRows.map((r) => r.id);
  if (ids.length >= limit) return ids;

  // 2. Trigram similarity + ILIKE on unaccented text.
  const rows = await prisma.$queryRaw<Array<{ productId: string; score: number }>>(Prisma.sql`
    SELECT t."productId",
           GREATEST(similarity(unaccent(t.name), unaccent(${q})),
                    similarity(unaccent(coalesce(t."shortDescription", '')), unaccent(${q})) * 0.6,
                    CASE WHEN unaccent(t.name) ILIKE unaccent(${'%' + q + '%'}) THEN 0.9 ELSE 0 END) AS score
    FROM "ProductTranslation" t
    JOIN "Product" p ON p.id = t."productId" AND p.status = 'ACTIVE'
    WHERE t.locale = ${db}::"Locale"
      AND (unaccent(t.name) ILIKE unaccent(${'%' + q + '%'})
           OR similarity(unaccent(t.name), unaccent(${q})) > 0.2
           OR similarity(unaccent(coalesce(t."shortDescription", '')), unaccent(${q})) > 0.25)
    ORDER BY score DESC
    LIMIT ${limit}
  `);
  for (const r of rows) if (!ids.includes(r.productId)) ids.push(r.productId);
  return ids.slice(0, limit);
}

async function matchCategories(
  query: string,
  locale: AppLocale,
  limit: number,
): Promise<SearchSuggestion[]> {
  const q = normalize(query).toLowerCase();
  if (q.length < 2) return [];
  const strip = (s: string) => s.normalize('NFD').replace(COMBINING_MARKS, '').toLowerCase();
  const nodes = flattenTree(await getCategoryTree());
  return nodes
    .filter(
      (n) => n.translations[locale] && strip(n.translations[locale]?.name ?? '').includes(strip(q)),
    )
    .slice(0, limit)
    .map((n) => ({
      kind: 'category' as const,
      id: n.id,
      title: n.translations[locale]?.name ?? '',
      subtitle: null,
      href: categoryHref(n, locale) ?? '/',
    }));
}

async function matchGuides(
  query: string,
  locale: AppLocale,
  limit: number,
): Promise<SearchSuggestion[]> {
  const q = normalize(query);
  if (q.length < 2) return [];
  const rows = await prisma.$queryRaw<
    Array<{ id: string; title: string; slug: string; excerpt: string | null }>
  >(Prisma.sql`
    SELECT pg.id, pt.title, pt.slug, pt.excerpt
    FROM "PageTranslation" pt
    JOIN "Page" pg ON pg.id = pt."pageId" AND pg."isActive" = true AND pg.template = 'GUIDE'
    WHERE pt.locale = ${toDbLocale(locale)}::"Locale"
      AND (unaccent(pt.title) ILIKE unaccent(${'%' + q + '%'}) OR similarity(unaccent(pt.title), unaccent(${q})) > 0.2)
    ORDER BY similarity(unaccent(pt.title), unaccent(${q})) DESC
    LIMIT ${limit}
  `);
  return rows.map((r) => ({
    kind: 'guide' as const,
    id: r.id,
    title: r.title,
    subtitle: r.excerpt,
    href: getPathname({ href: { pathname: '/poradna/[slug]', params: { slug: r.slug } }, locale }),
  }));
}

export async function search(
  query: string,
  locale: AppLocale,
  limits = { products: 24, categories: 5, guides: 5 },
): Promise<SearchResults> {
  const [productIds, categories, guides] = await Promise.all([
    matchProductIds(query, locale, limits.products),
    matchCategories(query, locale, limits.categories),
    matchGuides(query, locale, limits.guides),
  ]);
  const products = await getProductCardsByIds(productIds, locale);
  return { query: normalize(query), products, categories, guides };
}

/** Compact suggestions for the header search box. */
export async function suggest(query: string, locale: AppLocale): Promise<SearchSuggestion[]> {
  const results = await search(query, locale, { products: 5, categories: 3, guides: 2 });
  const kw = new Intl.NumberFormat(LOCALE_TAGS[locale], { maximumFractionDigits: 1 });
  const products: SearchSuggestion[] = results.products.map((p) => ({
    kind: 'product',
    id: p.id,
    title: p.name,
    subtitle:
      p.coolingKw && p.areaMinM2 && p.areaMaxM2
        ? `${kw.format(p.coolingKw)} kW · ${p.areaMinM2}–${p.areaMaxM2} m²`
        : p.sku,
    href: p.href,
  }));
  return [...products, ...results.categories, ...results.guides];
}
