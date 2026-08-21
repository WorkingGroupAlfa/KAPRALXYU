import { NextResponse, type NextRequest } from 'next/server';
import { getAdminSession } from '@/lib/admin/session';
import { can } from '@/lib/admin/permissions';
import { listProducts } from '@/lib/admin/queries/products';
import type { RawParams } from '@/lib/admin/table';

/** CSV export of the current product filter (all pages, max 5 000 rows). UTF-8 with BOM for Excel. */
export async function GET(request: NextRequest): Promise<NextResponse> {
  const session = await getAdminSession();
  if (!session || !can(session.role, 'products.view'))
    return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
  // Purchase cost is confidential — only roles with `products.price` get the column.
  const showCost = can(session.role, 'products.price');
  const raw: RawParams = Object.fromEntries(request.nextUrl.searchParams.entries());
  const rows: string[][] = [
    [
      'sku',
      'name',
      'category',
      'brand',
      'status',
      'type',
      'price_eur',
      'compare_at_eur',
      ...(showCost ? ['cost_eur'] : []),
      'on_hand',
      'reserved',
      'reorder_point',
      'sk',
      'en',
      'de',
      'energy_label',
    ],
  ];
  for (let page = 1; page <= 200; page += 1) {
    const result = await listProducts({ ...raw, page: String(page) });
    for (const r of result.rows) {
      rows.push([
        r.sku,
        r.name,
        r.categoryName,
        r.brandName ?? '',
        r.status,
        r.type,
        (r.priceCents / 100).toFixed(2),
        r.compareAtPriceCents !== null ? (r.compareAtPriceCents / 100).toFixed(2) : '',
        ...(showCost ? [r.costCents !== null ? (r.costCents / 100).toFixed(2) : ''] : []),
        String(r.onHand),
        String(r.reserved),
        String(r.reorderPoint),
        r.translations.sk ? '1' : '0',
        r.translations.en ? '1' : '0',
        r.translations.de ? '1' : '0',
        r.needsEnergyLabel ? (r.hasEnergyLabel ? '1' : '0') : 'n/a',
      ]);
    }
    if (page >= result.pageCount || rows.length > 5000) break;
  }
  const csv =
    '﻿' + rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(';')).join('\r\n');
  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="produkty-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
