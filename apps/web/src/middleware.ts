import createMiddleware from 'next-intl/middleware';
import { NextResponse, type NextRequest } from 'next/server';
import { CRAWLER, localeForDevice, primaryLanguage } from './i18n/device-locale';
import { localeCookie, routing, type Locale } from './i18n/routing';

const handleI18nRouting = createMiddleware(routing);

/**
 * DEMO BUILD: locale routing only. The admin panel and the DB-driven redirect table are not
 * part of the public demo.
 *
 * The home page opens in the visitor's language: an explicit choice from the switcher first, the
 * device language otherwise. Addresses with a prefix (/en, /uk) are always served as requested;
 * other Slovak addresses are handled by <DeviceLocaleRedirect>, which knows the translated slugs.
 */
export default function middleware(request: NextRequest) {
  // Only real page openings. The router's background fetches of "/" (prefetch for the language
  // switcher) must get the Slovak page, or a cached redirect would override the visitor's choice.
  const opensPage = (request.headers.get('sec-fetch-dest') ?? 'document') === 'document';
  if (
    opensPage &&
    request.nextUrl.pathname === '/' &&
    !CRAWLER.test(request.headers.get('user-agent') ?? '')
  ) {
    const chosen = request.cookies.get(localeCookie.name)?.value;
    const locale: Locale | null = (routing.locales as readonly string[]).includes(chosen ?? '')
      ? (chosen as Locale)
      : localeForDevice(primaryLanguage(request.headers.get('accept-language')));
    if (locale && locale !== routing.defaultLocale) {
      const url = request.nextUrl.clone();
      url.pathname = `/${locale}`;
      const response = NextResponse.redirect(url, 307);
      response.headers.set('Cache-Control', 'private, no-store');
      response.headers.set('Vary', 'Accept-Language, Cookie, Sec-Fetch-Dest');
      return response;
    }
  }
  return handleI18nRouting(request);
}

export const config = {
  // Skip Next internals, static files (anything with a dot) and the api routes.
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
};
