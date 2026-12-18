'use client';

import * as React from 'react';
import { Menu, Phone } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import type { AppPathnames } from '@/i18n/routing';
import { PriceModeToggle } from '@/components/catalog/price-mode';
import { Sheet } from '@/components/ui/sheet';

/** Static (non-parameterised) routes usable in the primary navigation. */
export type NavHref = Extract<AppPathnames, '/katalog' | '/montaz' | '/poradna' | '/kontakt'>;

export interface MobileMenuProps {
  phone: { display: string; href: string };
  siteName: string;
  items: ReadonlyArray<{ href: NavHref; label: string }>;
}

export function MobileMenu({ siteName, items, phone }: MobileMenuProps) {
  const t = useTranslations();
  const [open, setOpen] = React.useState(false);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={t('common.menu')}
        aria-haspopup="dialog"
        aria-expanded={open}
        className="-ml-2 inline-flex size-12 items-center justify-center rounded text-ink link-fill-box"
      >
        <Menu className="size-6" aria-hidden="true" strokeWidth={1.5} />
      </button>
      <Sheet open={open} onOpenChange={setOpen} title={siteName} side="right">
        <nav aria-label={t('nav.mainNavigation')}>
          <ul className="flex flex-col">
            {items.map((item) => (
              <li key={item.href} className="border-b border-border last:border-b-0">
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="link-fill flex min-h-12 items-center py-3 text-lg font-semibold text-ink no-underline"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <a
          href={phone.href}
          className="mt-6 flex min-h-12 items-center gap-3 rounded border border-border bg-paper px-4 py-3 no-underline"
        >
          <Phone className="size-5 text-steel" aria-hidden="true" strokeWidth={1.5} />
          <span className="flex flex-col">
            <span className="data font-semibold text-ink">{phone.display}</span>
            <span className="text-sm text-steel">{t('common.phoneHours')}</span>
          </span>
        </a>
        <div className="mt-4 flex items-center justify-between gap-3 text-sm">
          <span className="text-steel">{t('common.priceMode')}</span>
          <PriceModeToggle />
        </div>
      </Sheet>
    </div>
  );
}
