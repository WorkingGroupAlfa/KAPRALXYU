'use client';

import * as React from 'react';
import { Check, ChevronDown, Globe } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useParams } from 'next/navigation';
import { Link, usePathname } from '@/i18n/navigation';
import { routing, type Locale } from '@/i18n/routing';
import { cn } from '@/lib/cn';
import { useAlternateLinks } from './alternate-links';
import { markLocaleChosen } from './locale-suggest-banner';

/**
 * Language menu. Keeps the current page: for static routes next-intl translates the pathname
 * itself; for DB-backed entities (category/product/guide) the page provides translated paths
 * through <AlternateLinksProvider>. Choosing a locale sets the NEXT_LOCALE cookie (middleware).
 *
 * Keyboard: Enter/Space/ArrowDown open, arrows move, Esc closes and returns focus, Tab closes.
 */
export function LanguageSwitcher({ className }: { className?: string }) {
  const t = useTranslations();
  const locale = useLocale();
  const pathname = usePathname();
  const params = useParams();
  const alternates = useAlternateLinks();
  const [open, setOpen] = React.useState(false);
  const buttonRef = React.useRef<HTMLButtonElement>(null);
  const menuRef = React.useRef<HTMLDivElement>(null);
  const menuId = React.useId();

  React.useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!menuRef.current?.contains(target) && !buttonRef.current?.contains(target))
        setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  React.useEffect(() => {
    if (open) {
      menuRef.current
        ?.querySelector<HTMLElement>('[role="menuitemradio"][aria-checked="true"]')
        ?.focus();
    }
  }, [open]);

  const close = (returnFocus = true) => {
    setOpen(false);
    if (returnFocus) buttonRef.current?.focus();
  };

  const onChoose = () => {
    markLocaleChosen();
    close(false);
  };

  const onMenuKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const items = Array.from(
      menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitemradio"]') ?? [],
    );
    const index = items.findIndex((item) => item === document.activeElement);
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      items[(index + 1) % items.length]?.focus();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      items[(index - 1 + items.length) % items.length]?.focus();
    } else if (event.key === 'Home') {
      event.preventDefault();
      items[0]?.focus();
    } else if (event.key === 'End') {
      event.preventDefault();
      items[items.length - 1]?.focus();
    } else if (event.key === 'Tab') {
      setOpen(false);
    }
  };

  return (
    <div className={cn('relative', className)}>
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={`${t('nav.language')}: ${t(`locales.${locale}`)}`}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown') {
            event.preventDefault();
            setOpen(true);
          }
        }}
        className="inline-flex h-10 items-center gap-1.5 rounded px-2 text-sm font-semibold uppercase tracking-wide text-ink hover:bg-surface"
      >
        <Globe className="size-4 text-steel" aria-hidden="true" strokeWidth={1.5} />
        <span aria-hidden="true">{locale}</span>
        <ChevronDown
          className={cn('size-4 text-steel transition-transform', open && 'rotate-180')}
          aria-hidden="true"
          strokeWidth={1.5}
        />
      </button>
      {open ? (
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          aria-label={t('nav.language')}
          onKeyDown={onMenuKeyDown}
          className="absolute right-0 top-full z-50 mt-1 min-w-44 rounded border border-border bg-paper p-1 shadow-raised"
        >
          {routing.locales.map((target: Locale) => {
            const isCurrent = target === locale;
            const alternate = alternates?.[target];
            const item = (
              <>
                <span className="w-4">
                  {isCurrent ? (
                    <Check className="size-4" aria-hidden="true" strokeWidth={2} />
                  ) : null}
                </span>
                <span className="data text-xs uppercase text-steel">{target}</span>
                <span>{t(`locales.${target}`)}</span>
              </>
            );
            const itemClass =
              'flex w-full items-center gap-2 rounded px-2 py-2 text-left text-base no-underline hover:bg-surface aria-checked:font-semibold';
            // Entity pages: an explicit path per locale (may be missing when untranslated).
            if (alternates) {
              if (!alternate) {
                return (
                  <span
                    key={target}
                    role="menuitemradio"
                    aria-checked={isCurrent}
                    aria-disabled="true"
                    className={cn(itemClass, 'text-steel')}
                  >
                    {item}
                  </span>
                );
              }
              return (
                <a
                  key={target}
                  role="menuitemradio"
                  aria-checked={isCurrent}
                  href={alternate}
                  hrefLang={target}
                  className={itemClass}
                  tabIndex={-1}
                  onClick={onChoose}
                >
                  {item}
                </a>
              );
            }
            return (
              <Link
                key={target}
                role="menuitemradio"
                aria-checked={isCurrent}
                // Static routes: next-intl maps the internal pathname + params to the target locale.
                // @ts-expect-error -- TypeScript validates pathname/params pairs statically; for the *current* route they always match (pattern from next-intl docs).
                href={{ pathname, params }}
                locale={target}
                hrefLang={target}
                className={itemClass}
                tabIndex={-1}
                onClick={onChoose}
              >
                {item}
              </Link>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
