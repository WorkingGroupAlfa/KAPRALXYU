'use client';

import * as React from 'react';
import { GitCompareArrows, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { Link } from '@/i18n/navigation';

/**
 * Compare list lives in localStorage (max 4 ids) and syncs across tabs via the storage event.
 * The compare page itself is server-rendered from ?ids=, so the list is shareable.
 */
const KEY = 'terra.compare';
const MAX = 4;
const EVENT = 'terra:compare';

function read(): string[] {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === 'string').slice(0, MAX)
      : [];
  } catch {
    return [];
  }
}

function write(ids: string[]): void {
  localStorage.setItem(KEY, JSON.stringify(ids.slice(0, MAX)));
  window.dispatchEvent(new Event(EVENT));
}

export function useCompare() {
  const [ids, setIds] = React.useState<string[]>([]);
  React.useEffect(() => {
    const sync = () => setIds(read());
    sync();
    window.addEventListener(EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);
  const toggle = React.useCallback((id: string): 'added' | 'removed' | 'full' => {
    const current = read();
    if (current.includes(id)) {
      write(current.filter((x) => x !== id));
      return 'removed';
    }
    if (current.length >= MAX) return 'full';
    write([...current, id]);
    return 'added';
  }, []);
  const remove = React.useCallback((id: string) => write(read().filter((x) => x !== id)), []);
  const clear = React.useCallback(() => write([]), []);
  return { ids, toggle, remove, clear, max: MAX };
}

/**
 * Sticky bar at the bottom while at least one product is selected. Also the single hydration
 * point for server-rendered <CompareToggle/> buttons: click delegation + aria-pressed sync.
 */
export function CompareBar() {
  const t = useTranslations('compare');
  const { ids, clear, toggle } = useCompare();

  React.useEffect(() => {
    const sync = () => {
      const buttons = document.querySelectorAll<HTMLButtonElement>('[data-compare-id]');
      buttons.forEach((button) => {
        const active = ids.includes(button.dataset['compareId'] ?? '');
        button.setAttribute('aria-pressed', active ? 'true' : 'false');
        const label = button.querySelector('[data-compare-label]');
        const text = (active ? button.dataset['labelIn'] : button.dataset['labelAdd']) ?? '';
        if (label && label.textContent !== text) label.textContent = text;
      });
    };
    sync();
    // Pages and filters change without a reload: new cards need their state too.
    const main = document.getElementById('main');
    if (!main) return;
    const observer = new MutationObserver(sync);
    observer.observe(main, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [ids]);

  React.useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const button = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-compare-id]');
      const id = button?.dataset['compareId'];
      if (!button || !id) return;
      const result = toggle(id);
      if (result === 'full') toast(t('full', { max: MAX }));
      else toast(result === 'added' ? t('added') : t('removed'));
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [toggle, t]);

  if (ids.length === 0) return null;
  return (
    <div className="fixed inset-x-0 bottom-16 z-30 md:bottom-0" role="region" aria-label={t('bar')}>
      <div className="container-content">
        <div className="flex items-center gap-3 rounded-t border border-b-0 border-border bg-paper px-4 py-3 shadow-raised">
          <GitCompareArrows className="size-5 text-steel" aria-hidden="true" strokeWidth={1.5} />
          <span className="text-sm">{t('count', { count: ids.length, max: MAX })}</span>
          <Link
            href={{ pathname: '/porovnanie', query: { ids: ids.join(',') } }}
            className="ml-auto inline-flex h-10 items-center rounded bg-frost px-4 text-sm font-semibold text-paper no-underline hover:bg-frost-strong"
          >
            {t('open')}
          </Link>
          <button
            type="button"
            onClick={clear}
            aria-label={t('clear')}
            className="inline-flex size-10 items-center justify-center rounded link-fill"
          >
            <X className="size-5" aria-hidden="true" strokeWidth={1.5} />
          </button>
        </div>
      </div>
    </div>
  );
}
