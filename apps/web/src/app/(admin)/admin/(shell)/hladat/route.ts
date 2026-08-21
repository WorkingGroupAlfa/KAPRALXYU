import { NextResponse, type NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { getAdminSession } from '@/lib/admin/session';

/**
 * Global admin search (header field, shortcut "/"): an exact order number opens the order,
 * an exact SKU opens the product, otherwise falls back to the product list filtered by the query.
 */
export async function GET(req: NextRequest): Promise<Response> {
  const session = await getAdminSession();
  if (!session) return NextResponse.redirect(new URL('/admin/login', req.url));
  const q = (req.nextUrl.searchParams.get('q') ?? '').trim();
  if (!q) return NextResponse.redirect(new URL('/admin', req.url));

  if (/^\d{2}-\d{6}$/.test(q)) {
    const order = await prisma.order.findUnique({
      where: { orderNumber: q },
      select: { id: true },
    });
    if (order) return NextResponse.redirect(new URL(`/admin/objednavky/${order.id}`, req.url));
  }
  const variant = await prisma.productVariant.findFirst({
    where: { sku: { equals: q, mode: 'insensitive' } },
    select: { productId: true },
  });
  if (variant)
    return NextResponse.redirect(new URL(`/admin/produkty/${variant.productId}`, req.url));
  if (q.includes('@'))
    return NextResponse.redirect(new URL(`/admin/objednavky?q=${encodeURIComponent(q)}`, req.url));
  return NextResponse.redirect(new URL(`/admin/produkty?q=${encodeURIComponent(q)}`, req.url));
}
