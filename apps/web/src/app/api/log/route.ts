import { createHash } from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { log } from '@/lib/log';
import { rateLimit } from '@/lib/rate-limit';

/** Client-side error reports from the error boundaries (rate limited, no PII stored). */
const schema = z.object({
  digest: z.string().max(64).optional(),
  message: z.string().max(500),
  url: z.string().max(500),
  userAgent: z.string().max(300).optional(),
});

export async function POST(req: NextRequest): Promise<Response> {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
  if (!rateLimit(`client-error:${ip}`, 10, 60_000).ok)
    return NextResponse.json({ ok: false }, { status: 429 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ ok: false }, { status: 400 });
  // The IP is only used for rate limiting; the log keeps a truncated hash (correlation without PII).
  const ipHash = createHash('sha256').update(ip).digest('hex').slice(0, 12);
  log.error('client error boundary', { ...parsed.data, ipHash });
  return NextResponse.json({ ok: true });
}
