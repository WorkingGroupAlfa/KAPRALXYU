import { siteUrl } from '@/lib/site';

export const revalidate = 3600;

const SITEMAPS = ['products', 'categories', 'guides', 'static'] as const;

/** Sitemap index; each child sitemap lists all locale alternates per URL. */
export function GET(): Response {
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${SITEMAPS.map((name) => `  <sitemap><loc>${siteUrl}/sitemaps/${name}.xml</loc></sitemap>`).join('\n')}
</sitemapindex>`;
  return new Response(body, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
