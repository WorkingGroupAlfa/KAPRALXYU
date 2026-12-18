/**
 * The part of the listing filters that the browser needs: no validation library in here, so the
 * category page does not ship one.
 */
export const SORT_OPTIONS = [
  'relevance',
  'price-asc',
  'price-desc',
  'efficiency',
  'noise',
] as const;
export type SortOption = (typeof SORT_OPTIONS)[number];

export const ENERGY_CLASSES = ['APPP', 'APP', 'AP', 'A', 'B', 'C', 'D'] as const;

export const KW_STEPS = [
  { min: 2, max: 3, label: '2–3' },
  { min: 3, max: 4, label: '3–4' },
  { min: 4, max: 6, label: '4–6' },
  { min: 6, max: 10, label: '6–10' },
] as const;

export const NOISE_STEPS = [20, 22, 25, 30] as const;

interface Range {
  min: number;
  max: number;
}

export interface ListingFilters {
  kw?: Range;
  /** EUR, inclusive. */
  price?: Range;
  brand?: string[];
  class?: (typeof ENERGY_CLASSES)[number][];
  /** Max indoor dB. */
  noise?: number;
  stock?: boolean;
  inverter?: boolean;
  wifi?: boolean;
  refrigerant?: string;
  sort: SortOption;
  page: number;
}

/** Serialises filters back to a query string (omitting defaults). */
export function serializeFilters(f: Partial<ListingFilters>): string {
  const params = new URLSearchParams();
  if (f.kw) params.set('kw', `${f.kw.min}-${f.kw.max}`);
  if (f.price) params.set('price', `${f.price.min}-${f.price.max}`);
  if (f.brand?.length) params.set('brand', f.brand.join(','));
  if (f.class?.length) params.set('class', f.class.join(','));
  if (f.noise !== undefined) params.set('noise', String(f.noise));
  if (f.stock) params.set('stock', '1');
  if (f.inverter) params.set('inverter', '1');
  if (f.wifi) params.set('wifi', '1');
  if (f.refrigerant) params.set('refrigerant', f.refrigerant);
  if (f.sort && f.sort !== 'relevance') params.set('sort', f.sort);
  if (f.page && f.page > 1) params.set('page', String(f.page));
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

/** Query keys of a listing; anything else (utm tags and the like) does not change the page. */
export const FILTER_KEYS = [
  'kw',
  'price',
  'brand',
  'class',
  'noise',
  'stock',
  'inverter',
  'wifi',
  'refrigerant',
  'sort',
  'page',
] as const;

/**
 * Category pages are static, and a static page cannot read the query. The middleware therefore moves
 * the filters into the last path segment ("~" + base64url), invisible to the visitor, so that every
 * filtered listing is a cacheable page too.
 */
export function filterSegment(query: string): string {
  return `~${btoa(query).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}`;
}

export function queryFromSegment(segment: string | undefined): string | null {
  const raw = segment?.replace(/^%7E/i, '~');
  if (!raw?.startsWith('~')) return null;
  try {
    return atob(raw.slice(1).replace(/-/g, '+').replace(/_/g, '/'));
  } catch {
    return '';
  }
}
