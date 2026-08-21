import { rateLimit } from '@/lib/rate-limit';
import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { isAppLocale } from '@karpan/shared';
import { suggest } from '@/lib/catalog/search';

const querySchema = z.object({
  q: z.string().trim().min(2).max(80),
  locale: z.string().optional(),
});

/** Instant suggestions for the header search box. Cached briefly at the edge/CDN. */
export async function GET(request: NextRequest): Promise<NextResponse> {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
  if (!rateLimit(`search:${ip}`, 120, 60_000).ok)
    return NextResponse.json({ error: 'RATE_LIMITED' }, { status: 429 });
  const parsed = querySchema.safeParse({
    q: request.nextUrl.searchParams.get('q') ?? '',
    locale: request.nextUrl.searchParams.get('locale') ?? undefined,
  });
  if (!parsed.success) return NextResponse.json({ items: [] }, { status: 200 });
  const locale = isAppLocale(parsed.data.locale) ? parsed.data.locale : 'sk';
  const items = await suggest(parsed.data.q, locale);
  return NextResponse.json(
    { items },
    { headers: { 'Cache-Control': 'public, max-age=60, s-maxage=300' } },
  );
}
