import { NextResponse, type NextRequest } from 'next/server';
import { timingSafeEqual } from 'node:crypto';
import { prisma } from '@/lib/db';
import { renderInvoicePdf } from '@/lib/pdf/invoice';
import { rateLimit } from '@/lib/rate-limit';

/**
 * GET /api/orders/:orderNumber/invoice?t=<accessToken>[&inline=1]
 * Invoice PDF for the customer (order access token). Staff use /admin/objednavky/:id/faktura.
 * 404 (not 403) on a wrong token so order numbers cannot be probed; never cached; noindex.
 */
function tokenMatches(a: string, b: string): boolean {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && ba.length > 0 && timingSafeEqual(ba, bb);
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ orderNumber: string }> },
): Promise<Response> {
  const { orderNumber } = await context.params;
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
  if (!rateLimit(`invoice:${ip}`, 30, 60_000).ok)
    return NextResponse.json({ error: 'RATE_LIMITED' }, { status: 429 });
  const token = request.nextUrl.searchParams.get('t') ?? '';
  const inline = request.nextUrl.searchParams.get('inline') === '1';

  const order = await prisma.order.findUnique({
    where: { orderNumber },
    select: { id: true, accessToken: true },
  });
  if (!order) return NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 });

  if (!tokenMatches(token, order.accessToken))
    return NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 });

  const rendered = await renderInvoicePdf(order.id);
  if (!rendered) return NextResponse.json({ error: 'NO_INVOICE' }, { status: 404 });
  return new NextResponse(rendered.bytes, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Length': String(rendered.bytes.byteLength),
      'Content-Disposition': `${inline ? 'inline' : 'attachment'}; filename="${rendered.fileName}"`,
      'Cache-Control': 'private, no-store',
      'X-Robots-Tag': 'noindex',
    },
  });
}
