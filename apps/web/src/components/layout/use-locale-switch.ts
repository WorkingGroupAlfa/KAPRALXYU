'use client';

import * as React from 'react';
import { useLocale } from 'next-intl';
import { useParams, useRouter } from 'next/navigation';
import { getPathname, usePathname } from '@/i18n/navigation';
import { localeCookie, routing, type Locale } from '@/i18n/routing';
import { getAlternateLinks, useAlternateLinks } from './alternate-links';

/** Set once the visitor has expressed a preference (switched language or dismissed the offer). */
export const LOCALE_CHOICE_KEY = 'terra.locale.chosen';

export function markLocaleChosen(): void {
  try {
    localStorage.setItem(LOCALE_CHOICE_KEY, '1');
  } catch {
    // Storage may be unavailable (private mode); the banner simply shows again next time.
  }
}

/** The middleware writes this cookie on document requests only, so a client-side switch sets it here. */
function writeLocaleCookie(locale: Locale): void {
  const { name, maxAge, sameSite } = localeCookie;
  document.cookie = `${name}=${locale}; Max-Age=${maxAge}; Path=/; SameSite=${sameSite}`;
}

/**
 * The current page in another language, without reloading the document.
 *
 * Static routes: next-intl translates the pathname. DB-backed entities (category/product/guide)
 * publish their translated paths through <AlternateLinksProvider>. Paths carry no forced default
 * prefix (next-intl's <Link locale> points at /sk/…, which the middleware then redirects), and the
 * target is prefetched in full, which <Link locale> never does.
 */
export function useLocaleSwitch() {
  const locale = useLocale();
  const pathname = usePathname();
  const params = useParams();
  useAlternateLinks(); // re-render when the page publishes other paths
  const router = useRouter();

  const hrefFor = React.useCallback(
    (target: Locale): string | null => {
      const alternates = getAlternateLinks();
      const path = alternates
        ? alternates[target]
        : // @ts-expect-error -- pathname/params always match for the current route (next-intl pattern).
          getPathname({ href: { pathname, params }, locale: target });
      // Filters, search terms and order tokens mean the same in every language. Only called for
      // elements that are mounted in the browser.
      return path ? `${path}${window.location.search}` : null;
    },
    [pathname, params],
  );

  /** Loads the page in the given languages (default: all others); the router reuses fresh entries. */
  const prefetch = React.useCallback(
    (targets: readonly Locale[] = routing.locales) => {
      for (const target of targets) {
        const href = target === locale ? null : hrefFor(target);
        if (href) router.prefetch(href);
      }
    },
    [hrefFor, locale, router],
  );

  /** Link click handler. Returns true when the language is being switched in this tab. */
  const onSwitchClick = (event: React.MouseEvent<HTMLAnchorElement>, target: Locale): boolean => {
    markLocaleChosen();
    // New tab/window: leave it to the browser.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
    const href = hrefFor(target);
    if (!href) return false;
    event.preventDefault();
    if (target === locale) return false;
    writeLocaleCookie(target);
    router.push(href, { scroll: false });
    return true;
  };

  return { hrefFor, prefetch, onSwitchClick };
}
