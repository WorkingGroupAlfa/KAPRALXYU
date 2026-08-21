'use client';

import * as React from 'react';
import { X } from 'lucide-react';
import { useLocale } from 'next-intl';
import { useParams } from 'next/navigation';
import { Link, usePathname } from '@/i18n/navigation';
import { routing, type Locale } from '@/i18n/routing';
import { useAlternateLinks } from './alternate-links';

/** Banner strings for every locale, passed from the server layout so the offer is shown in the *suggested* language. */
export type LocaleBannerMessages = Record<
  Locale,
  { title: string; switch: string; dismiss: string; region: string }
>;

/** Set once the visitor has expressed a preference (switched language or dismissed the offer). */
export const LOCALE_CHOICE_KEY = 'karpan.locale.chosen';

export function markLocaleChosen(): void {
  try {
    localStorage.setItem(LOCALE_CHOICE_KEY, '1');
  } catch {
    // Storage may be unavailable (private mode); the banner simply shows again next time.
  }
}

/**
 * Non-blocking language suggestion. We never redirect on Accept-Language (bad for SEO and
 * annoying); instead, when the browser language differs from the page locale and the visitor has
 * not expressed a preference yet, we offer a switch. The preference marker lives in localStorage
 * (strictly necessary, no third party); the NEXT_LOCALE cookie itself is set by the middleware.
 */
export function LocaleSuggestBanner({
  messages,
  languageNames,
}: {
  messages: LocaleBannerMessages;
  languageNames: Record<Locale, string>;
}) {
  const locale = useLocale();
  const pathname = usePathname();
  const params = useParams();
  const alternates = useAlternateLinks();
  const [suggested, setSuggested] = React.useState<Locale | null>(null);

  React.useEffect(() => {
    try {
      if (localStorage.getItem(LOCALE_CHOICE_KEY) === '1') return;
    } catch {
      return;
    }
    const preferred = navigator.languages
      .map((tag) => tag.slice(0, 2).toLowerCase())
      .find((tag): tag is Locale => (routing.locales as readonly string[]).includes(tag));
    if (preferred && preferred !== locale) setSuggested(preferred);
  }, [locale]);

  if (!suggested) return null;
  if (alternates && !alternates[suggested]) return null;

  const language = languageNames[suggested];
  const m = messages[suggested];
  const t = (key: keyof LocaleBannerMessages[Locale]) => m[key].replace('{language}', language);
  const dismiss = () => {
    markLocaleChosen();
    setSuggested(null);
  };

  const linkClass =
    'inline-flex h-10 items-center rounded border border-frost bg-frost px-4 text-sm font-semibold text-paper no-underline hover:bg-frost-strong';

  return (
    <section
      role="region"
      aria-label={t('region')}
      lang={suggested}
      // Fixed overlay (not in the document flow): appearing after hydration must not shift the page (CLS).
      className="fixed inset-x-0 bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-50 border-t border-border bg-frost-tint md:bottom-4 md:left-auto md:right-4 md:max-w-md md:rounded md:border"
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2 text-sm">
        <p className="w-full min-w-0 sm:w-auto">{t('title')}</p>
        {alternates?.[suggested] ? (
          <a
            href={alternates[suggested]}
            hrefLang={suggested}
            className={linkClass}
            onClick={markLocaleChosen}
          >
            {t('switch')}
          </a>
        ) : (
          <Link
            // @ts-expect-error -- pathname/params always match for the current route (next-intl pattern).
            href={{ pathname, params }}
            locale={suggested}
            hrefLang={suggested}
            className={linkClass}
            onClick={markLocaleChosen}
          >
            {t('switch')}
          </Link>
        )}
        <button
          type="button"
          onClick={dismiss}
          className="ml-auto inline-flex h-10 shrink-0 items-center gap-1 rounded px-2 text-sm font-semibold hover:bg-paper"
        >
          <X className="size-4" aria-hidden="true" strokeWidth={1.5} />
          {t('dismiss')}
        </button>
      </div>
    </section>
  );
}
