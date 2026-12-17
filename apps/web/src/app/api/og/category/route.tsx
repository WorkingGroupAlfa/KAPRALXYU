import type { NextRequest } from 'next/server';
import { isAppLocale, type AppLocale } from '@karpan/shared';
import { getTranslations } from 'next-intl/server';
import { resolveCategoryPath } from '@/lib/catalog/tree';
import { ogCard } from '@/lib/og/render';

/**
 * Category Open Graph image. Categories live under a catch-all route, where the file convention
 * (opengraph-image.tsx) is not allowed, so the category page points og:image here:
 * /api/og/category?locale=sk&path=klimatizacie/nastenne
 */
export const revalidate = 3600;

export async function GET(req: NextRequest): Promise<Response> {
  const rawLocale = req.nextUrl.searchParams.get('locale') ?? 'sk';
  const locale: AppLocale = isAppLocale(rawLocale) ? rawLocale : 'sk';
  const path = (req.nextUrl.searchParams.get('path') ?? '').replace(/^\/+|\/+$/g, '');
  const category = path ? await resolveCategoryPath(path.split('/'), locale) : null;
  const tr = category?.translations[locale];
  const t = await getTranslations({ locale, namespace: 'catalog' });
  return ogCard({
    locale,
    eyebrow: t('title'),
    title: tr?.h1 ?? tr?.name ?? 'Terra Energia',
    subtitle: tr?.metaDescription ?? undefined,
  });
}
