'use client';

import * as React from 'react';
import { Search } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import { cn } from '@/lib/cn';
import { fieldFocusClassName } from '@/components/ui/field';
import type { SearchSuggestion } from '@/lib/catalog/search';

/**
 * Header search with instant suggestions (products, categories, guides) from /api/search.
 * WAI-ARIA combobox: ArrowUp/Down move, Enter opens the highlighted item or submits the query,
 * Esc closes. Submitting without a highlight goes to the search results page.
 */
export function SearchBox({ className, compact }: { className?: string; compact?: boolean }) {
  const t = useTranslations('nav');
  const ts = useTranslations('search');
  const locale = useLocale();
  const router = useRouter();
  const [query, setQuery] = React.useState('');
  const [items, setItems] = React.useState<SearchSuggestion[]>([]);
  const [open, setOpen] = React.useState(false);
  const [active, setActive] = React.useState(-1);
  const listId = React.useId();
  const abortRef = React.useRef<AbortController | null>(null);

  React.useEffect(() => {
    if (query.trim().length < 2) {
      setItems([]);
      return;
    }
    const controller = new AbortController();
    abortRef.current?.abort();
    abortRef.current = controller;
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}&locale=${locale}`, {
          signal: controller.signal,
        });
        if (!res.ok) return;
        const data = (await res.json()) as { items: SearchSuggestion[] };
        setItems(data.items);
        setOpen(true);
        setActive(-1);
      } catch {
        // aborted or offline — keep previous suggestions
      }
    }, 180);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, locale]);

  const submit = () => {
    const q = query.trim();
    if (!q) return;
    setOpen(false);
    router.push({ pathname: '/vyhladavanie', query: { q } });
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown' && items.length) {
      e.preventDefault();
      setOpen(true);
      setActive((a) => (a + 1) % items.length);
    } else if (e.key === 'ArrowUp' && items.length) {
      e.preventDefault();
      setActive((a) => (a - 1 + items.length) % items.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const item = active >= 0 ? items[active] : undefined;
      if (item) window.location.assign(item.href);
      else submit();
    } else if (e.key === 'Escape') {
      setOpen(false);
      setActive(-1);
    }
  };

  return (
    <div className={cn('relative', className)}>
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className="relative"
      >
        <label htmlFor={`${listId}-input`} className="sr-only">
          {t('search')}
        </label>
        <input
          id={`${listId}-input`}
          type="search"
          role="combobox"
          aria-expanded={open && items.length > 0}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `${listId}-opt-${active}` : undefined}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => items.length && setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 120)}
          onKeyDown={onKeyDown}
          placeholder={t('searchPlaceholder')}
          autoComplete="off"
          enterKeyHint="search"
          className={cn(
            'w-full rounded border border-border-strong bg-paper pl-10 pr-3 text-base placeholder:text-steel/80 hover:border-ink',
            fieldFocusClassName,
            compact ? 'h-10' : 'h-12',
          )}
        />
        <Search
          className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-steel"
          aria-hidden="true"
          strokeWidth={1.5}
        />
      </form>
      {open && items.length > 0 ? (
        <ul
          id={listId}
          role="listbox"
          aria-label={ts('suggestions')}
          className="absolute left-0 right-0 top-full z-50 mt-1 max-h-[70dvh] overflow-y-auto rounded border border-border bg-paper py-1 shadow-raised"
        >
          {items.map((item, index) => (
            <li
              key={`${item.kind}-${item.id}`}
              id={`${listId}-opt-${index}`}
              role="option"
              aria-selected={index === active}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => window.location.assign(item.href)}
              className={cn(
                'link-fill-box flex cursor-pointer items-baseline gap-3 px-3 py-2',
                index === active && 'bg-frost-tint',
              )}
            >
              <span className="eyebrow w-16 shrink-0">{ts(`kind.${item.kind}`)}</span>
              <span className="min-w-0">
                <span className="block truncate font-semibold">{item.title}</span>
                {item.subtitle ? (
                  <span className="data block truncate text-xs text-steel">{item.subtitle}</span>
                ) : null}
              </span>
            </li>
          ))}
          <li className="border-t border-border px-3 py-2 text-sm">
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={submit}
              className="font-semibold link-fill"
            >
              {ts('showAll', { query })}
            </button>
          </li>
        </ul>
      ) : null}
    </div>
  );
}
