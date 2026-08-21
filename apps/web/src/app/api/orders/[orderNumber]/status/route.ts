import { NextResponse, type NextRequest } from 'next/server';
import { getOrderStatus } from '@/lib/checkout/orders';

/** Polled by the thank-you page while an online payment settles. Requires the order access token. */
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ orderNumber: string }> },
): Promise<NextResponse> {
  const { orderNumber } = await context.params;
  const token = request.nextUrl.searchParams.get('t') ?? '';
  const status = await getOrderStatus(orderNumber, token);
  if (!status)
    return NextResponse.json(
      { error: 'NOT_FOUND' },
      { status: 404, headers: { 'Cache-Control': 'no-store' } },
    );
  return NextResponse.json(status, { headers: { 'Cache-Control': 'no-store' } });
}
