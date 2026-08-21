import { unstable_cache } from 'next/cache';
import type { AppLocale } from '@karpan/shared';
import { prisma } from '@/lib/db';
import { cacheTags, REVALIDATE_SECONDS } from '@/lib/cache';

export type BannerPlacement = 'home_top' | 'category_top' | 'checkout';

export interface BannerDto {
  id: string;
  key: string;
  title: string;
  body: string | null;
  ctaLabel: string | null;
  ctaHref: string | null;
  startsAt: string | null;
  endsAt: string | null;
}

/**
 * Active banners for a placement, localized. Cached with the `pages` tag (admin banner actions
 * revalidate it); the date window is evaluated at request time in the component, so a scheduled
 * banner appears/disappears without a cache purge (±1 h revalidate granularity).
 */
export const listBanners = (placement: BannerPlacement, locale: AppLocale) =>
  unstable_cache(
    async (): Promise<BannerDto[]> => {
      const rows = await prisma.banner.findMany({
        where: { placement, isActive: true },
        orderBy: [{ sortOrder: 'asc' }, { key: 'asc' }],
      });
      const pick = (sk: string | null, en: string | null, de: string | null, uk?: string | null) => {
        const v =
          locale === 'en' ? en : locale === 'de' ? de : locale === 'uk' ? (uk ?? en) : sk;
        return v && v.trim() ? v : null;
      };
      return rows.map((b) => ({
        id: b.id,
        key: b.key,
        title: pick(b.titleSk, b.titleEn, b.titleDe, b.titleUk) ?? b.titleSk,
        body: pick(b.bodySk, b.bodyEn, b.bodyDe, b.bodyUk),
        ctaLabel: pick(b.ctaLabelSk, b.ctaLabelEn, b.ctaLabelDe, b.ctaLabelUk),
        ctaHref: b.ctaHref && /^(\/(?!\/)|https:\/\/)/.test(b.ctaHref) ? b.ctaHref : null,
        startsAt: b.startsAt?.toISOString() ?? null,
        endsAt: b.endsAt?.toISOString() ?? null,
      }));
    },
    ['banners', placement, locale],
    { revalidate: REVALIDATE_SECONDS, tags: [cacheTags.pages] },
  )();
