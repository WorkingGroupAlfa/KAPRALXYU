import { z } from 'zod';
import { ENERGY_CLASSES, SORT_OPTIONS, type ListingFilters } from './filter-query';

export * from './filter-query';

/**
 * Listing filters live in the URL so pages are shareable and (for the whitelist) indexable.
 * Keys are short and stable; values are human-readable (slugs, ranges "min-max").
 */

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
