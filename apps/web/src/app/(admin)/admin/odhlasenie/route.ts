import { NextResponse, type NextRequest } from 'next/server';

/**
 * GET /admin/odhlasenie?next=… — clears the admin cookie and lands on the login page. Used when a
 * cookie still carries a syntactically valid JWT that the server no longer accepts (session version
 * bumped by a password change/reset, user deactivated): the edge guard would otherwise bounce
 * /admin/login back to /admin in a loop.
 */
export function GET(request: NextRequest): NextResponse {
  const next = request.nextUrl.searchParams.get('next') ?? '/admin';
  const url = request.nextUrl.clone();
  url.pathname = '/admin/login';
  url.search = `?next=${encodeURIComponent(next.startsWith('/admin') ? next : '/admin')}`;
  const res = NextResponse.redirect(url);
  res.cookies.set('karpan_admin', '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/admin',
    maxAge: 0,
  });
  return res;
}
