import 'server-only';
import { headers } from 'next/headers';

/**
 * In-memory sliding-window rate limiter for Server Actions and Route Handlers.
 * Per-process (fine for a single instance / one container). Behind a load balancer with several
 * instances, add an edge or reverse-proxy limit as well — see LAUNCH-CHECKLIST.md.
 */
interface Bucket {
  hits: number[];
}
const buckets = new Map<string, Bucket>();
let lastSweep = Date.now();

export interface RateLimitResult {
  ok: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export function rateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  const now = Date.now();
  if (now - lastSweep > 60_000) {
    for (const [k, b] of buckets) {
      b.hits = b.hits.filter((t) => now - t < windowMs);
      if (b.hits.length === 0) buckets.delete(k);
    }
    lastSweep = now;
  }
  const bucket = buckets.get(key) ?? { hits: [] };
  bucket.hits = bucket.hits.filter((t) => now - t < windowMs);
  if (bucket.hits.length >= limit) {
    const oldest = bucket.hits[0] ?? now;
    buckets.set(key, bucket);
    return {
      ok: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((oldest + windowMs - now) / 1000)),
    };
  }
  bucket.hits.push(now);
  buckets.set(key, bucket);
  return { ok: true, remaining: limit - bucket.hits.length, retryAfterSeconds: 0 };
}

/** Client IP for keying (first x-forwarded-for hop behind the reverse proxy). */
export async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get('x-forwarded-for')?.split(',')[0]?.trim() || h.get('x-real-ip') || 'unknown';
}

/** Convenience for Server Actions: `if (!(await limitAction('placeOrder', 5, 60_000)).ok) return …`. */
export async function limitAction(
  scope: string,
  limit: number,
  windowMs: number,
  extraKey = '',
): Promise<RateLimitResult> {
  const ip = await clientIp();
  return rateLimit(`${scope}:${ip}${extraKey ? `:${extraKey}` : ''}`, limit, windowMs);
}
