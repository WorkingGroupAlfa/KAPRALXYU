import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

/**
 * DEMO BUILD: locale routing only. The admin panel and the DB-driven redirect table are not
 * part of the public demo.
 */
export default createMiddleware(routing);

export const config = {
  // Skip Next internals, static files (anything with a dot) and the api routes.
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
};
