import { NextResponse, type NextRequest } from 'next/server';
import { getAdminSession } from '@/lib/admin/session';
import { can } from '@/lib/admin/permissions';
import { renderInvoicePdf } from '@/lib/pdf/invoice';

/**
 * GET /admin/objednavky/:id/faktura — invoice PDF for staff. Lives under /admin because the admin
 * session cookie is scoped to that path; customers use /api/orders/:number/invoice?t=<token>.
 */
export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
): Promise<Response> {
  const session = await getAdminSession();
  if (!session || !can(session.role, 'orders.view'))
    return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
  const { id } = await context.params;
  const rendered = await renderInvoicePdf(id);
  if (!rendered) return NextResponse.json({ error: 'NO_INVOICE' }, { status: 404 });
  return new NextResponse(rendered.bytes, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Length': String(rendered.bytes.byteLength),
      'Content-Disposition': `inline; filename="${rendered.fileName}"`,
      'Cache-Control': 'private, no-store',
      'X-Robots-Tag': 'noindex',
    },
  });
}
