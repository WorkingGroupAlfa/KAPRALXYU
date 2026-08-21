import { NextResponse, type NextRequest } from 'next/server';
import { isAppLocale, type AppLocale } from '@karpan/shared';
import { LEGAL_ROUTES, type LegalKey } from '@/lib/legal/queries';
import { renderLegalPdf } from '@/lib/pdf/legal';
import { rateLimit } from '@/lib/rate-limit';

/**
 * GET /api/legal/:key?locale=sk[&inline=1] — legal page as PDF (durable medium). Attached to the
 * order confirmation e-mail (terms) and linked from the legal pages ("download as PDF").
 */
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ key: string }> },
): Promise<Response> {
  const { key } = await context.params;
  if (!(key in LEGAL_ROUTES)) return NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 });
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
  if (!rateLimit(`legal-pdf:${ip}`, 30, 60_000).ok)
    return NextResponse.json({ error: 'RATE_LIMITED' }, { status: 429 });
  const raw = request.nextUrl.searchParams.get('locale') ?? 'sk';
  const locale: AppLocale = isAppLocale(raw) ? raw : 'sk';
  const inline = request.nextUrl.searchParams.get('inline') === '1';
  const rendered = await renderLegalPdf(key as LegalKey, locale);
  if (!rendered) return NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 });
  return new NextResponse(rendered.bytes, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Length': String(rendered.bytes.byteLength),
      'Content-Disposition': `${inline ? 'inline' : 'attachment'}; filename="${rendered.fileName}"`,
      'Cache-Control': 'public, max-age=300',
      'X-Robots-Tag': 'noindex',
    },
  });
}
