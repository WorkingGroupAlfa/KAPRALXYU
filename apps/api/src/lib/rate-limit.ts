import type { NextFunction, Request, Response } from 'express';

/**
 * In-memory sliding-window rate limiter (per process). Webhook endpoints are additionally protected
 * by signature verification; this only caps abusive request rates. For multi-instance deployments add
 * a limit at the reverse proxy as well (see LAUNCH-CHECKLIST.md).
 */
const buckets = new Map<string, number[]>();

export function rateLimit(opts: { limit: number; windowMs: number; keyPrefix: string }) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const now = Date.now();
    const key = `${opts.keyPrefix}:${req.ip ?? 'unknown'}`;
    const hits = (buckets.get(key) ?? []).filter((t) => now - t < opts.windowMs);
    if (hits.length >= opts.limit) {
      const retry = Math.max(1, Math.ceil(((hits[0] ?? now) + opts.windowMs - now) / 1000));
      res.setHeader('Retry-After', String(retry));
      res.status(429).json({ error: 'RATE_LIMITED' });
      return;
    }
    hits.push(now);
    buckets.set(key, hits);
    if (buckets.size > 10_000) {
      for (const [k, v] of buckets) if (v.every((t) => now - t >= opts.windowMs)) buckets.delete(k);
    }
    next();
  };
}
