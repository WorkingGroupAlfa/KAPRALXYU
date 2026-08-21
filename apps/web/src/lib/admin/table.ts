import { z } from 'zod';

/** URL-state helpers for server-side tables: page/sort/dir + arbitrary filters, all in searchParams. */
export type RawParams = Record<string, string | string[] | undefined>;

export function firstParam(raw: RawParams, key: string): string | undefined {
  const v = raw[key];
  const s = Array.isArray(v) ? v[0] : v;
  return s === '' ? undefined : s;
}

export interface TableState<F extends string> {
  page: number;
  pageSize: number;
  sort: { field: F; dir: 'asc' | 'desc' };
}

export function parseTableState<F extends string>(
  raw: RawParams,
  fields: readonly F[],
  defaultSort: { field: F; dir: 'asc' | 'desc' },
  pageSize = 25,
): TableState<F> {
  const page = z.coerce
    .number()
    .int()
    .min(1)
    .catch(1)
    .parse(firstParam(raw, 'page') ?? 1);
  const sortField = firstParam(raw, 'sort');
  const dirParam = firstParam(raw, 'dir');
  const dir = dirParam === 'asc' ? 'asc' : dirParam === 'desc' ? 'desc' : defaultSort.dir;
  const field = fields.includes(sortField as F) ? (sortField as F) : defaultSort.field;
  return { page, pageSize, sort: { field, dir } };
}

/** Builds a query string from the current params with overrides (page reset when filters change). */
export function withParams(
  raw: RawParams,
  overrides: Record<string, string | number | undefined>,
): string {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(raw)) {
    const s = Array.isArray(v) ? v[0] : v;
    if (s) params.set(k, s);
  }
  for (const [k, v] of Object.entries(overrides)) {
    if (v === undefined || v === '') params.delete(k);
    else params.set(k, String(v));
  }
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}
