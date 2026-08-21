import { z } from 'zod';

/**
 * Listing filters live in the URL so pages are shareable and (for the whitelist) indexable.
 * Keys are short and stable; values are human-readable (slugs, ranges "min-max").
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

const range = z
  .string()
  .regex(/^\d+(\.\d+)?-\d+(\.\d+)?$/)
  .transform((v) => {
    const [min, max] = v.split('-').map(Number) as [number, number];
    return { min, max };
  });

const csv = z.string().transform((v) =>
  v
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
);
const flag = z.enum(['1']).transform(() => true);

export const filterSchema = z.object({
  kw: range.optional(),
  price: range.optional(), // EUR, inclusive
  brand: csv.optional(),
  class: csv.pipe(z.array(z.enum(ENERGY_CLASSES))).optional(),
  noise: z.coerce.number().int().min(15).max(60).optional(), // max indoor dB
  stock: flag.optional(),
  inverter: flag.optional(),
  wifi: flag.optional(),
  refrigerant: z.string().max(10).optional(),
  sort: z.enum(SORT_OPTIONS).default('relevance'),
  page: z.coerce.number().int().min(1).default(1),
});

export type ListingFilters = z.infer<typeof filterSchema>;
export type RawSearchParams = Record<string, string | string[] | undefined>;

export const PAGE_SIZE = 24;

/** Parses search params leniently: an invalid value drops that filter instead of failing the page. */
export function parseFilters(raw: RawSearchParams): ListingFilters {
  const single: Record<string, string> = {};
  for (const [key, value] of Object.entries(raw)) {
    const v = Array.isArray(value) ? value[0] : value;
    if (typeof v === 'string' && v !== '') single[key] = v;
  }
  const result = filterSchema.safeParse(single);
  if (result.success) return result.data;
  // Retry without the offending keys.
  const bad = new Set(result.error.issues.map((i) => String(i.path[0])));
  for (const key of bad) delete single[key];
  const retry = filterSchema.safeParse(single);
  return retry.success ? retry.data : filterSchema.parse({});
}

/** Which filter keys are set (excluding sort/page). */
export function activeFilterKeys(f: ListingFilters): string[] {
  return (
    ['kw', 'price', 'brand', 'class', 'noise', 'stock', 'inverter', 'wifi', 'refrigerant'] as const
  ).filter((k) => f[k] !== undefined);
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

export function hasActiveFilters(f: ListingFilters): boolean {
  return activeFilterKeys(f).length > 0;
}

/**
 * Canonical representation for LandingFacet lookup: only single-brand or single-kW-range
 * filters (nothing else set, default sort, page 1) are candidates for indexation.
 */
export function facetQueryOf(f: ListingFilters): string | null {
  const keys = activeFilterKeys(f);
  if (f.sort !== 'relevance' || f.page !== 1) return null;
  if (keys.length !== 1) return null;
  if (keys[0] === 'brand' && f.brand?.length === 1) return `brand=${f.brand[0]}`;
  if (keys[0] === 'kw' && f.kw) return `kw=${f.kw.min}-${f.kw.max}`;
  return null;
}
