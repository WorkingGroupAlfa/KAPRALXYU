import { unstable_cache } from '@/lib/data-cache';
import { toDbLocale, type AppLocale } from '@karpan/shared';
import type { PageTemplate } from '@karpan/db';
import { prisma } from '@/lib/db';
import { cacheTags, REVALIDATE_SECONDS } from '@/lib/cache';
import { getPathname } from '@/i18n/navigation';
import { sanitizeHtml } from '@/lib/html/sanitize';

/** Guides (/poradna) and legal/landing pages come from Page + PageTranslation. */

export interface PageSummaryDto {
  id: string;
  key: string;
  template: PageTemplate;
  title: string;
  slug: string;
  excerpt: string | null;
  href: string;
  publishedAt: string | null;
  relatedCategoryKey: string | null;
}

export interface PageDetailDto extends PageSummaryDto {
  bodyHtml: string;
  metaTitle: string | null;
  metaDescription: string | null;
  noIndex: boolean;
  pathsByLocale: Partial<Record<AppLocale, string>>;
  faq: Array<{ question: string; answer: string }>;
  updatedAt: string;
}

function guideHref(slug: string, locale: AppLocale): string {
  return getPathname({ href: { pathname: '/poradna/[slug]', params: { slug } }, locale });
}

export const listGuides = (locale: AppLocale, take?: number) =>
  unstable_cache(
    async (): Promise<PageSummaryDto[]> => {
      const rows = await prisma.page.findMany({
        where: {
          isActive: true,
          template: 'GUIDE',
          translations: { some: { locale: toDbLocale(locale) } },
        },
        include: { translations: { where: { locale: toDbLocale(locale) } } },
        orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
        ...(take ? { take } : {}),
      });
      return rows.flatMap((r) => {
        const t = r.translations[0];
        if (!t) return [];
        return [
          {
            id: r.id,
            key: r.key,
            template: r.template,
            title: t.title,
            slug: t.slug,
            excerpt: t.excerpt,
            href: guideHref(t.slug, locale),
            publishedAt: r.publishedAt?.toISOString() ?? null,
            relatedCategoryKey: r.relatedCategoryKey,
          },
        ];
      });
    },
    ['guides', locale, String(take ?? 'all')],
    { revalidate: REVALIDATE_SECONDS, tags: [cacheTags.pages] },
  )();

/** Guides linked to any of the given category keys (a category and its ancestors), newest first. */
export const listGuidesForCategories = (locale: AppLocale, categoryKeys: string[], take = 3) =>
  unstable_cache(
    async (): Promise<PageSummaryDto[]> => {
      if (categoryKeys.length === 0) return [];
      const rows = await prisma.page.findMany({
        where: {
          isActive: true,
          template: 'GUIDE',
          relatedCategoryKey: { in: categoryKeys },
          translations: { some: { locale: toDbLocale(locale) } },
        },
        include: { translations: { where: { locale: toDbLocale(locale) } } },
        orderBy: [{ publishedAt: 'desc' }],
        take,
      });
      return rows.flatMap((r) => {
        const t = r.translations[0];
        if (!t) return [];
        return [
          {
            id: r.id,
            key: r.key,
            template: r.template,
            title: t.title,
            slug: t.slug,
            excerpt: t.excerpt,
            href: guideHref(t.slug, locale),
            publishedAt: r.publishedAt?.toISOString() ?? null,
            relatedCategoryKey: r.relatedCategoryKey,
          },
        ];
      });
    },
    ['guides-for', locale, categoryKeys.join(','), String(take)],
    { revalidate: REVALIDATE_SECONDS, tags: [cacheTags.pages] },
  )();

export async function getPageBySlug(
  slug: string,
  locale: AppLocale,
  template: PageTemplate,
): Promise<PageDetailDto | null> {
  const t = await prisma.pageTranslation.findUnique({
    where: { locale_slug: { locale: toDbLocale(locale), slug } },
    select: { pageId: true },
  });
  if (!t) return null;
  return getPageById(t.pageId, locale, template);
}

export const getPageById = (id: string, locale: AppLocale, template: PageTemplate) =>
  unstable_cache(
    async (): Promise<PageDetailDto | null> => {
      const row = await prisma.page.findFirst({
        where: { id, isActive: true, template },
        include: { translations: true, faqItems: true },
      });
      if (!row) return null;
      const t = row.translations.find((x) => x.locale === toDbLocale(locale));
      if (!t) return null;
      const pathsByLocale: Partial<Record<AppLocale, string>> = {};
      for (const tr of row.translations) {
        const l = tr.locale.toLowerCase() as AppLocale;
        pathsByLocale[l] = template === 'GUIDE' ? guideHref(tr.slug, l) : `/${tr.slug}`;
      }
      return {
        id: row.id,
        key: row.key,
        template: row.template,
        title: t.title,
        slug: t.slug,
        excerpt: t.excerpt,
        href: pathsByLocale[locale] ?? '/',
        publishedAt: row.publishedAt?.toISOString() ?? null,
        relatedCategoryKey: row.relatedCategoryKey,
        bodyHtml: sanitizeHtml(t.bodyHtml),
        metaTitle: t.metaTitle,
        metaDescription: t.metaDescription,
        noIndex: t.noIndex,
        pathsByLocale,
        faq: row.faqItems
          .filter((f) => f.locale === toDbLocale(locale))
          .sort((a, b) => a.sortOrder - b.sortOrder)
          .map((f) => ({ question: f.question, answer: f.answer })),
        updatedAt: row.updatedAt.toISOString(),
      };
    },
    ['page', id, locale],
    { revalidate: REVALIDATE_SECONDS, tags: [cacheTags.page(id), cacheTags.pages] },
  )();

export async function getAllGuidePaths(): Promise<
  Array<{ id: string; updatedAt: Date; paths: Partial<Record<AppLocale, string>> }>
> {
  const rows = await prisma.page.findMany({
    where: { isActive: true, template: 'GUIDE' },
    select: {
      id: true,
      updatedAt: true,
      translations: { select: { locale: true, slug: true, noIndex: true } },
    },
  });
  return rows.map((r) => {
    const paths: Partial<Record<AppLocale, string>> = {};
    for (const t of r.translations) {
      if (t.noIndex) continue;
      const l = t.locale.toLowerCase() as AppLocale;
      paths[l] = guideHref(t.slug, l);
    }
    return { id: r.id, updatedAt: r.updatedAt, paths };
  });
}

/** Category FAQ items for a locale (FAQPage JSON-LD + accordion). */
export const getCategoryFaq = (categoryId: string, locale: AppLocale) =>
  unstable_cache(
    async () => {
      const rows = await prisma.faqItem.findMany({
        where: { categoryId, locale: toDbLocale(locale) },
        orderBy: { sortOrder: 'asc' },
      });
      return rows.map((r) => ({ question: r.question, answer: r.answer }));
    },
    ['category-faq', categoryId, locale],
    { revalidate: REVALIDATE_SECONDS, tags: [cacheTags.category(categoryId)] },
  )();

export const getLandingFacet = (categoryId: string, facetQuery: string, locale: AppLocale) =>
  unstable_cache(
    async () => {
      const row = await prisma.landingFacet.findUnique({
        where: { categoryId_facetQuery: { categoryId, facetQuery } },
        include: { translations: { where: { locale: toDbLocale(locale) } } },
      });
      if (!row || !row.isActive) return null;
      const t = row.translations[0];
      if (!t) return null;
      return {
        title: t.title,
        h1: t.h1,
        metaDescription: t.metaDescription,
        introHtml: t.introHtml ? sanitizeHtml(t.introHtml) : null,
      };
    },
    ['landing-facet', categoryId, facetQuery, locale],
    { revalidate: REVALIDATE_SECONDS, tags: [cacheTags.category(categoryId)] },
  )();
