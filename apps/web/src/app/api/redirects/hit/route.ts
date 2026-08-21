import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { rateLimit } from '@/lib/rate-limit';

/** Hit counter for redirects (fire-and-forget from the middleware via waitUntil). */
export async function POST(req: NextRequest): Promise<Response> {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
  if (!rateLimit(`redirect-hit:${ip}`, 60, 60_000).ok)
    return NextResponse.json({ ok: false }, { status: 429 });
  const parsed = z
    .object({ id: z.string().min(1).max(64) })
    .safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ ok: false }, { status: 400 });
  await prisma.redirect.updateMany({
    where: { id: parsed.data.id },
    data: { hits: { increment: 1 } },
  });
  return NextResponse.json({ ok: true });
}
