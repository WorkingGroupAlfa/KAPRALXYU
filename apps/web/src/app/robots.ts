import type { MetadataRoute } from 'next';
import { siteUrl } from '@/lib/site';

/** Blocks admin, api, cart/checkout, sorted/paginated listings and compare/search pages. */
export default function robots(): MetadataRoute.Robots {
  const disallow = [
    '/admin',
    '/api/',
    '/*?*sort=',
    '/*?*page=',
    '/kosik',
    '/en/cart',
    '/de/warenkorb',
    '/pokladna',
    '/en/checkout',
    '/de/kasse',
    '/porovnanie',
    '/en/compare',
    '/de/vergleich',
    '/vyhladavanie',
    '/en/search',
    '/de/suche',
    '/ui-kit',
  ];
  return {
    rules: [{ userAgent: '*', allow: ['/', '/*?page=1'], disallow }],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
