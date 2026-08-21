import createMiddleware from 'next-intl/middleware';
import { jwtVerify } from 'jose/jwt/verify';
import { NextResponse, type NextFetchEvent, type NextRequest } from 'next/server';
import { routing } from './i18n/routing';

const intl = createMiddleware(routing);
const ADMIN_COOKIE = 'karpan_admin';

/**
 * /admin/* — session guard (JWT in httpOnly cookie, verified at the edge). Unauthenticated
 * requests go to /admin/login. Everything else — locale routing.
 */
async function adminGuard(request: NextRequest): Promise<NextResponse> {
  const { pathname, search } = request.nextUrl;
  const isPublic = pathname === '/admin/login' || pathname === '/admin/forbidden';
  const token = request.cookies.get(ADMIN_COOKIE)?.value;
  let valid = false;
  if (token) {
    try {
      const secret = process.env.ADMIN_JWT_SECRET ?? '';
      await jwtVerify(token, new TextEncoder().encode(secret), { algorithms: ['HS256'] });
      valid = true;
    } catch {
      valid = false;
    }
  }
  if (!valid && !isPublic) {
    const url = request.nextUrl.clone();
    url.pathname = '/admin/login';
    url.search = `?next=${encodeURIComponent(pathname + search)}`;
    return NextResponse.redirect(url);
  }
  if (valid && pathname === '/admin/login') {
    const url = request.nextUrl.clone();
    url.pathname = '/admin';
    url.search = '';
    return NextResponse.redirect(url);
  }
  const headers = new Headers(request.headers);
  headers.set('x-admin-path', pathname + search);
  const response = NextResponse.next({ request: { headers } });
  response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  return response;
}

/**
 * Redirect table (admin → Obsah → Presmerovania), 301 by default. The edge runtime cannot query
 * the DB, so the map is fetched from /api/redirects and cached in module scope for 60 s.
 */
type RedirectMap = Record<string, { id: string; to: string; code: number }>;
let redirectCache: { at: number; map: RedirectMap } | null = null;

async function redirectMap(origin: string): Promise<RedirectMap> {
  const now = Date.now();
  if (redirectCache && now - redirectCache.at < 60_000) return redirectCache.map;
  try {
    const res = await fetch(`${origin}/api/redirects`, { cache: 'no-store' });
    if (!res.ok) throw new Error(String(res.status));
    const map = (await res.json()) as RedirectMap;
    redirectCache = { at: now, map };
    return map;
  } catch {
    // Keep serving with the stale map (or none) rather than failing the request.
    redirectCache = { at: now, map: redirectCache?.map ?? {} };
    return redirectCache.map;
  }
}

async function tableRedirect(
  request: NextRequest,
  event: NextFetchEvent,
): Promise<NextResponse | null> {
  const { pathname, origin } = request.nextUrl;
  const map = await redirectMap(origin);
  const key = pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
  const hit = map[key] ?? map[pathname];
  // Same-site absolute paths only (defence in depth — the admin schema enforces the same rule).
  if (!hit || !/^\/(?!\/)/.test(hit.to)) return null;
  const target = new URL(hit.to + request.nextUrl.search, origin);
  event.waitUntil(
    fetch(`${origin}/api/redirects/hit`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ id: hit.id }),
    }).catch(() => undefined),
  );
  return NextResponse.redirect(target, hit.code === 302 ? 302 : 301);
}

export default async function middleware(request: NextRequest, event: NextFetchEvent) {
  if (request.nextUrl.pathname.startsWith('/admin')) return adminGuard(request);
  const redirected = await tableRedirect(request, event);
  if (redirected) return redirected;
  return intl(request);
}

export const config = {
  // Skip Next internals, static files (anything with a dot) and the api routes.
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
};
