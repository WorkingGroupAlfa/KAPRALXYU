'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/cn';

/** Sidebar links with active state (client only for pathname). */
export function AdminNav({
  items,
}: {
  items: Array<{ href: string; label: string; shortcut?: string }>;
}) {
  const pathname = usePathname();
  return (
    <nav className="flex flex-col gap-0.5 px-2" aria-label="Разделы">
      {items.map((item) => {
        const active =
          item.href === '/admin' ? pathname === '/admin' : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'flex items-center justify-between rounded px-3 py-2 text-sm font-semibold no-underline',
              active ? 'bg-ink text-paper' : 'text-ink hover:bg-surface',
            )}
          >
            {item.label}
            {item.shortcut ? (
              <span className={cn('data text-xs', active ? 'text-paper/70' : 'text-steel')}>
                {item.shortcut}
              </span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}
