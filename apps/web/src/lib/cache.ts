/**
 * Cache tag conventions. Admin mutations call revalidateTag() with the same helpers,
 * so listing pages and product pages are refreshed point-wise, not site-wide.
 */
export const REVALIDATE_SECONDS = 3600;

export const cacheTags = {
  categories: 'categories',
  products: 'products',
  pages: 'pages',
  settings: 'settings',
  redirects: 'redirects',
  product: (id: string) => `product:${id}`,
  category: (id: string) => `category:${id}`,
  page: (id: string) => `page:${id}`,
} as const;
