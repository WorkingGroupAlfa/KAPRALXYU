import { BookOpen, LayoutGrid, Phone } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { CartButton } from './cart-button';

/** Mobile bottom bar: Katalóg · Poradňa · Zavolať · Košík. Tap targets ≥ 48px. */
export function BottomBar({ phone }: { phone: { display: string; href: string } }) {
  const t = useTranslations();
  const item =
    'link-fill-box flex h-14 w-full min-w-0 flex-col items-center justify-center gap-0.5 px-1 text-xs font-semibold text-ink no-underline [&>span]:max-w-full [&>span]:truncate';
  return (
    <nav
      aria-label={t('nav.mobileNavigation')}
      className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-border bg-paper md:hidden"
    >
      <ul className="flex min-w-0">
        <li className="flex-1">
          <Link href="/katalog" className={item}>
            <LayoutGrid className="size-5" aria-hidden="true" strokeWidth={1.5} />
            {t('nav.catalog')}
          </Link>
        </li>
        <li className="flex-1">
          <Link href="/poradna" className={item}>
            <BookOpen className="size-5" aria-hidden="true" strokeWidth={1.5} />
            {t('nav.guides')}
          </Link>
        </li>
        <li className="flex-1">
          <a href={phone.href} className={item}>
            <Phone className="size-5" aria-hidden="true" strokeWidth={1.5} />
            {t('common.call')}
          </a>
        </li>
        <li className="flex-1">
          <CartButton layout="stacked" />
        </li>
      </ul>
    </nav>
  );
}
