import { LogOut } from 'lucide-react';
import Link from 'next/link';
import type { AdminSession } from '@/lib/admin/session';
import { can, ROLE_LABELS, type AdminAction } from '@/lib/admin/permissions';
import { logout } from '@/lib/admin/actions/auth';
import { AdminNav } from './nav';
import { Shortcuts } from './shortcuts';

interface NavItem {
  href: string;
  label: string;
  action: AdminAction;
  shortcut?: string;
}

const NAV: NavItem[] = [
  { href: '/admin', label: 'Обзор', action: 'dashboard.view', shortcut: 'g d' },
  { href: '/admin/produkty', label: 'Товары', action: 'products.view', shortcut: 'g p' },
  { href: '/admin/sklad', label: 'Склад', action: 'stock.edit', shortcut: 'g s' },
  { href: '/admin/objednavky', label: 'Заказы', action: 'orders.view', shortcut: 'g o' },
  { href: '/admin/leady', label: 'Запросы', action: 'leads.view', shortcut: 'g l' },
  { href: '/admin/obsah', label: 'Контент', action: 'content.edit', shortcut: 'g c' },
  { href: '/admin/nastavenia', label: 'Настройки', action: 'settings.edit' },
  { href: '/admin/compliance', label: 'Compliance', action: 'compliance.view' },
  { href: '/admin/uzivatelia', label: 'Пользователи', action: 'users.manage' },
];

/** Admin chrome: sidebar (role-filtered), search, user block, global shortcuts. Slovak-only UI for staff. */
export function AdminShell({
  session,
  children,
}: {
  session: AdminSession;
  children: React.ReactNode;
}) {
  const items = NAV.filter((n) => can(session.role, n.action));
  return (
    <div data-admin className="flex min-h-dvh">
      <a href="#admin-main" className="sr-only-focusable rounded font-semibold">
        Перейти к содержимому
      </a>
      <aside
        className="hidden w-60 shrink-0 flex-col border-r border-border bg-paper lg:flex"
        aria-label="Главная навигация админки"
      >
        <div className="px-5 py-5">
          <Link
            href="/admin"
            className="font-display text-xl font-bold tracking-tight no-underline"
          >
            Karpan <span className="text-steel">Admin</span>
          </Link>
          <span className="temp-axis mt-1 block h-0.5 w-12" aria-hidden="true" />
        </div>
        <AdminNav items={items.map(({ href, label, shortcut }) => ({ href, label, shortcut }))} />
        <div className="mt-auto border-t border-border p-4 text-sm">
          <p className="font-semibold">{session.displayName}</p>
          <p className="text-steel">{ROLE_LABELS[session.role]}</p>
          <div className="mt-3 flex items-center justify-between">
            <Link href="/admin/profil" className="no-underline hover:underline">
              Профиль и 2FA
            </Link>
            <form action={logout}>
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded px-2 py-1 text-steel hover:bg-surface hover:text-ink"
                aria-label="Выйти"
              >
                <LogOut className="size-4" aria-hidden="true" strokeWidth={1.5} />
              </button>
            </form>
          </div>
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center gap-3 border-b border-border bg-paper px-4 lg:px-6">
          <details className="relative lg:hidden">
            <summary className="cursor-pointer list-none rounded border border-border-strong px-3 py-1.5 text-sm font-semibold [&::-webkit-details-marker]:hidden">
              Menu
            </summary>
            <nav
              className="absolute left-0 top-full z-40 mt-1 w-56 rounded border border-border bg-paper p-2 shadow-raised"
              aria-label="Навигация"
            >
              {items.map((i) => (
                <Link
                  key={i.href}
                  href={i.href}
                  className="block rounded px-2 py-2 text-sm no-underline hover:bg-surface"
                >
                  {i.label}
                </Link>
              ))}
            </nav>
          </details>
          <form action="/admin/hladat" method="get" role="search" className="max-w-md flex-1">
            <label htmlFor="admin-search" className="sr-only">
              Поиск товара, SKU или заказа
            </label>
            <input
              id="admin-search"
              name="q"
              type="search"
              placeholder="Поиск товара, SKU или заказа ( / )"
              className="h-9 w-full rounded border border-border-strong bg-paper px-3 text-sm placeholder:text-steel/80"
              data-admin-search
            />
          </form>
          <span className="ml-auto hidden text-xs text-steel lg:inline">
            Горячие клавиши: / поиск · g p товары · g o заказы · n новый
          </span>
        </header>
        <main id="admin-main" tabIndex={-1} className="flex-1 px-4 py-6 focus:outline-none lg:px-8">
          {children}
        </main>
      </div>
      <Shortcuts />
    </div>
  );
}
