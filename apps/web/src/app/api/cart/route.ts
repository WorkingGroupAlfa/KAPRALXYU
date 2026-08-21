import { NextResponse } from 'next/server';
import { getCartCount } from '@/lib/cart/queries';

/** Cart badge count for the (static) header; 0 when no cart cookie exists. */
export async function GET(): Promise<NextResponse> {
  const count = await getCartCount();
  return NextResponse.json({ count }, { headers: { 'Cache-Control': 'private, no-store' } });
}
