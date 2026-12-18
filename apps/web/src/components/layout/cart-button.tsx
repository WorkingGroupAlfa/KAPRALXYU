'use client';

import * as React from 'react';
import { ShoppingCart } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/cn';

/** Last count seen in this tab, shown at once when a language switch remounts the header. */
let knownCount = 0;

/**
 * Cart entry with live count. The count is fetched client-side from /api/cart so that the
 * (static, cached) layout never reads cookies; the endpoint returns 0 without a cart cookie.
 */
export function CartButton({
  className,
  layout = 'inline',
}: {
  className?: string;
  layout?: 'inline' | 'stacked';
}) {
  const t = useTranslations('nav');
  const [count, setCount] = React.useState(knownCount);

  React.useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetch('/api/cart', { cache: 'no-store' });
        if (!res.ok) return;
        const data = (await res.json()) as { count: number };
        knownCount = data.count;
        if (!cancelled) setCount(data.count);
      } catch {
        // offline: keep last known count
      }
    };
    void load();
    window.addEventListener('terra:cart', load);
    return () => {
      cancelled = true;
      window.removeEventListener('terra:cart', load);
    };
  }, []);

  return (
    <Link
      href="/kosik"
      prefetch={false}
      className={cn(
        'relative text-ink no-underline',
        layout === 'inline'
          ? 'inline-flex h-10 items-center gap-3 rounded px-3 link-fill'
          : 'flex h-14 w-full flex-col items-center justify-center gap-0.5 text-xs font-semibold',
        className,
      )}
      aria-label={t('cartItems', { count })}
    >
      <span className="relative">
        <ShoppingCart className="size-5" aria-hidden="true" strokeWidth={1.5} />
        {count > 0 ? (
          <span
            className="data absolute -right-2 -top-2 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-ember px-1 text-xs font-semibold leading-none text-paper"
            aria-hidden="true"
          >
            {count}
          </span>
        ) : null}
      </span>
      <span className={cn(layout === 'inline' ? 'hidden text-sm font-semibold md:inline' : '')}>
        {t('cart')}
      </span>
    </Link>
  );
}
