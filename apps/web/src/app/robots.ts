import type { MetadataRoute } from 'next';

/** DEMO BUILD: keep the demo deployment out of search engines. */
export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: '*', disallow: '/' }] };
}
