import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { CartButton } from './cart-button';
import { LanguageSwitcher } from './language-switcher';
import { Logo } from './logo';
import { MobileMenu, type NavHref } from './mobile-menu';
import { SearchBox } from './search-box';

/**
 * Header: logo, primary nav, search entry, cart, language.
 * Search and cart are wired to real routes; live suggestions and cart contents come in phases 2–3.
 */
/** Header-only wordmark: everything else (footer, metadata, e-mails) keeps `common.siteName`. */
const HEADER_BRAND = 'TERRA ENERGIA';

export function Header({ phone }: { phone: { display: string; href: string } }) {
  const t = useTranslations();
  const navItems = [
    { href: '/katalog', label: t('nav.catalog') },
    { href: '/montaz', label: t('nav.installation') },
    { href: '/poradna', label: t('nav.guides') },
    { href: '/kontakt', label: t('nav.contact') },
  ] as const satisfies ReadonlyArray<{ href: NavHref; label: string }>;

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-paper">
      <div className="container-content flex h-16 min-w-0 items-center gap-2 sm:gap-4 md:h-[72px]">
        <MobileMenu siteName={t('common.siteName')} items={navItems} phone={phone} />
        <Logo siteName={HEADER_BRAND} className="min-w-0 shrink sm:mr-2" />

        <nav aria-label={t('nav.mainNavigation')} className="hidden md:block">
          <ul className="flex items-center gap-1">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="inline-flex h-10 items-center rounded px-3 font-semibold text-ink no-underline hover:bg-surface"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-1">
          <SearchBox compact className="hidden w-64 lg:block xl:w-80" />
          {/* Cart lives in the bottom bar on phones (wrapper, because cn() does not merge display classes). */}
          <span className="hidden md:inline-flex">
            <CartButton />
          </span>
          <LanguageSwitcher />
        </div>
      </div>
      <div className="container-content pb-3 lg:hidden">
        <SearchBox compact />
      </div>
    </header>
  );
}
