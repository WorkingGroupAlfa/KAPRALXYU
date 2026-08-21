'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/cn';

const TABS = [
  { href: '/admin/obsah', label: 'Страницы и статьи' },
  { href: '/admin/obsah/faq', label: 'FAQ категорий' },
  { href: '/admin/obsah/presmerovania', label: 'Редиректы' },
  { href: '/admin/obsah/bannery', label: 'Баннеры' },
  { href: '/admin/obsah/kupony', label: 'Купоны' },
];

export function ContentNav() {
  const pathname = usePathname();
  const ref = React.useRef<HTMLElement>(null);
  // On phones the tab strip scrolls; bring the active tab into view instead of leaving it off-screen.
  React.useEffect(() => {
    ref.current
      ?.querySelector('[aria-current="page"]')
      ?.scrollIntoView({ inline: 'center', block: 'nearest' });
  }, [pathname]);
  return (
    <nav
      ref={ref}
      aria-label="Разделы контента"
      tabIndex={0}
      className="mb-6 flex gap-1 overflow-x-auto border-b border-border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-frost"
    >
      {TABS.map((t) => {
        const active =
          t.href === '/admin/obsah'
            ? pathname === '/admin/obsah' || /^\/admin\/obsah\/(novy|[a-z0-9]{20,})$/.test(pathname)
            : pathname.startsWith(t.href);
        return (
          <Link
            key={t.href}
            href={t.href}
            aria-current={active ? 'page' : undefined}
            className={cn(
              '-mb-px whitespace-nowrap border-b-2 px-4 py-2 text-sm font-semibold no-underline',
              active ? 'border-ink text-ink' : 'border-transparent text-steel hover:text-ink',
            )}
          >
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
