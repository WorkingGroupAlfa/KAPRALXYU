import { LOCALE_TAGS, type AppLocale } from '@karpan/shared';
import { getPathname } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { getAllCategoryPaths, getAllProductPaths } from '@/lib/catalog/products';
import { getAllGuidePaths } from '@/lib/content/pages';
import { LEGAL_STATIC_ROUTES } from '@/lib/legal/queries';
import { siteUrl } from '@/lib/site';

export const revalidate = 3600;

const MAX_URLS = 45_000;

interface Entry {
  paths: Partial<Record<AppLocale, string>>;
  lastmod?: Date;
  changefreq: 'daily' | 'weekly' | 'monthly';
  priority: number;
}

function xmlEscape(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * One <url> per locale version, each carrying the full set of xhtml:link alternates
 * (Google's recommended form for multilingual sitemaps).
 */
function renderEntries(entries: Entry[]): string {
  const urls: string[] = [];
  for (const entry of entries) {
    const locales = routing.locales.filter((l) => entry.paths[l]);
    const alternates = [
      ...locales.map(
        (l) =>
          `    <xhtml:link rel="alternate" hreflang="${LOCALE_TAGS[l]}" href="${xmlEscape(`${siteUrl}${entry.paths[l]}`)}"/>`,
      ),
      ...(entry.paths[routing.defaultLocale]
        ? [
            `    <xhtml:link rel="alternate" hreflang="x-default" href="${xmlEscape(`${siteUrl}${entry.paths[routing.defaultLocale]}`)}"/>`,
          ]
        : []),
    ].join('\n');
    for (const l of locales) {
      urls.push(
        `  <url>\n    <loc>${xmlEscape(`${siteUrl}${entry.paths[l]}`)}</loc>\n${alternates}\n${entry.lastmod ? `    <lastmod>${entry.lastmod.toISOString()}</lastmod>\n` : ''}    <changefreq>${entry.changefreq}</changefreq>\n    <priority>${entry.priority.toFixed(1)}</priority>\n  </url>`,
      );
      if (urls.length >= MAX_URLS) break;
    }
  }
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>`;
}

const STATIC_ROUTES = [
  '/',
  '/katalog',
  '/montaz',
  '/kontakt',
  '/poradna',
  ...LEGAL_STATIC_ROUTES,
] as const;

async function entriesFor(name: string): Promise<Entry[] | null> {
  switch (name) {
    case 'products':
      return (await getAllProductPaths()).map((p) => ({
        paths: p.paths,
        lastmod: p.updatedAt,
        changefreq: 'weekly',
        priority: 0.8,
      }));
    case 'categories':
      return (await getAllCategoryPaths()).map((c) => ({
        paths: c.paths,
        changefreq: 'daily',
        priority: 0.9,
      }));
    case 'guides':
      return (await getAllGuidePaths()).map((g) => ({
        paths: g.paths,
        lastmod: g.updatedAt,
        changefreq: 'monthly',
        priority: 0.6,
      }));
    case 'static':
      return STATIC_ROUTES.map((href) => {
        const paths: Partial<Record<AppLocale, string>> = {};
        for (const l of routing.locales) paths[l] = getPathname({ href, locale: l });
        return {
          paths,
          changefreq: href === '/' ? 'daily' : 'monthly',
          priority: href === '/' ? 1 : 0.5,
        };
      });
    default:
      return null;
  }
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ name: string }> },
): Promise<Response> {
  const { name } = await context.params;
  const entries = await entriesFor(name.replace(/\.xml$/, ''));
  if (!entries) return new Response('Not found', { status: 404 });
  return new Response(renderEntries(entries), {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
