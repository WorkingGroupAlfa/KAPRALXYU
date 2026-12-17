import { unstable_cache } from '@/lib/data-cache';
import { toDbLocale, type AppLocale } from '@karpan/shared';
import { prisma } from '@/lib/db';
import { cacheTags, REVALIDATE_SECONDS } from '@/lib/cache';
import { sanitizeHtml } from '@/lib/html/sanitize';

/** Storefront routes for the eight legal pages; keys mirror packages/db seed `legal-*`. */
export const LEGAL_ROUTES = {
  terms: '/obchodne-podmienky',
  privacy: '/ochrana-osobnych-udajov',
  complaints: '/reklamacny-poriadok',
  shipping: '/doprava-a-platba',
  withdrawal: '/odstupenie-od-zmluvy',
  cookies: '/cookies',
  accessibility: '/vyhlasenie-o-pristupnosti',
  disputes: '/riesenie-sporov',
} as const;
export type LegalKey = keyof typeof LEGAL_ROUTES;

export interface LegalPageDto {
  id: string;
  key: LegalKey;
  title: string;
  excerpt: string | null;
  bodyHtml: string;
  metaTitle: string | null;
  metaDescription: string | null;
  noIndex: boolean;
  updatedAt: string;
}

export const getLegalPage = (key: LegalKey, locale: AppLocale) =>
  unstable_cache(
    async (): Promise<LegalPageDto | null> => {
      const row = await prisma.page.findFirst({
        where: { key: `legal-${key}`, isActive: true, template: 'LEGAL' },
        include: { translations: { where: { locale: toDbLocale(locale) } } },
      });
      const t = row?.translations[0];
      if (!row || !t) return null;
      return {
        id: row.id,
        key,
        title: t.title,
        excerpt: t.excerpt,
        bodyHtml: sanitizeHtml(t.bodyHtml),
        metaTitle: t.metaTitle,
        metaDescription: t.metaDescription,
        noIndex: t.noIndex,
        updatedAt: row.updatedAt.toISOString(),
      };
    },
    ['legal', key, locale],
    { revalidate: REVALIDATE_SECONDS, tags: [cacheTags.pages] },
  )();

/** Legal pages are always fresh in the sitemap ("static" set) — see sitemaps/[name]. */
export const LEGAL_STATIC_ROUTES = Object.values(LEGAL_ROUTES);
