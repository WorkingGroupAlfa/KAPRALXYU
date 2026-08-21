import 'server-only';

import { apiBaseUrl } from '@/lib/api-url';

/** Calls the api service's internal endpoints (mail preview/send, mark paid, refunds). */
export async function apiInternal<T>(
  path: string,
  body?: unknown,
  init?: { method?: 'POST' | 'GET' },
): Promise<{ ok: true; data: T } | { ok: false; status: number; error: string }> {
  const base = apiBaseUrl();
  try {
    const res = await fetch(`${base}/internal${path}`, {
      method: init?.method ?? 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-internal-token': process.env.INTERNAL_API_TOKEN ?? '',
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(10_000),
      cache: 'no-store',
    });
    if (!res.ok) return { ok: false, status: res.status, error: (await res.text()).slice(0, 300) };
    return { ok: true, data: (await res.json()) as T };
  } catch (error) {
    return { ok: false, status: 0, error: error instanceof Error ? error.message : 'unreachable' };
  }
}
