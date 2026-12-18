'use client';

import * as React from 'react';
import { useLocale } from 'next-intl';
import { useRouter } from 'next/navigation';
import { CRAWLER, localeForDevice } from '@/i18n/device-locale';
import { usePathname } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { getAlternateLinks } from './alternate-links';
import { hasChosenLocale, useLocaleSwitch } from './use-locale-switch';

/**
 * Opens an unprefixed (Slovak) page in the visitor's language when they land on it directly, unless
 * they have picked a language themselves. The home page is redirected earlier, by the middleware;
 * this covers the rest, where the translated address is known only to the page itself.
 */
export function DeviceLocaleRedirect() {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const { hrefFor } = useLocaleSwitch();
  const done = React.useRef(false);

  React.useEffect(() => {
    if (done.current) return;
    if (
      locale !== routing.defaultLocale ||
      hasChosenLocale() ||
      CRAWLER.test(navigator.userAgent)
    ) {
      done.current = true;
      return;
    }
    const target = localeForDevice(navigator.languages[0] ?? navigator.language);
    if (!target || target === locale) {
      done.current = true;
      return;
    }
    // Entity pages publish their translated paths from an effect; wait for them.
    if (pathname.includes('[') && !getAlternateLinks()) return;
    const href = hrefFor(target);
    done.current = true;
    if (href) router.replace(`${href}${window.location.hash}`, { scroll: false });
  }, [hrefFor, locale, pathname, router]);

  return null;
}
