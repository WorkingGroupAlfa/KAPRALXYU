import { Phone, Truck, Wrench } from 'lucide-react';
import { getFormatter, getTranslations } from 'next-intl/server';
import { getCompany } from '@/lib/settings';
import { loadShippingMethods } from '@/lib/checkout/shipping';
import { PriceModeToggle } from '@/components/catalog/price-mode';

/** Delivery, service area and a phone number that is readable at arm's length. */
export async function Topbar() {
  const [t, company, methods] = await Promise.all([
    getTranslations(),
    getCompany(),
    loadShippingMethods(),
  ]);
  // Free-shipping threshold comes from the shipping tariffs, never from a hard-coded string.
  const freeAbove = methods
    .filter((m) => m.isActive && m.freeAboveCents !== null)
    .map((m) => m.freeAboveCents ?? 0)
    .sort((a, b) => a - b)[0];
  const format = await getFormatter();
  return (
    <div
      role="region"
      aria-label={t('topbar.regionLabel')}
      className="hidden border-b border-border bg-surface text-sm md:block"
    >
      <div className="container-content flex h-10 items-center justify-between gap-6">
        <ul className="flex min-w-0 items-center gap-6 text-steel">
          <li className="flex items-center gap-2">
            <Truck className="size-4" aria-hidden="true" strokeWidth={1.5} />
            {freeAbove !== undefined
              ? t('topbar.freeShippingAbove', {
                  amount: format.number(freeAbove / 100, 'currencyRounded'),
                })
              : t('topbar.freeShippingNone')}
          </li>
          <li className="hidden items-center gap-2 lg:flex">
            <Wrench className="size-4" aria-hidden="true" strokeWidth={1.5} />
            {t('topbar.installationRegion', { region: company.serviceRegion })}
          </li>
        </ul>
        <div className="flex items-center gap-5">
          <PriceModeToggle />
          <a
            href={company.phoneHref}
            className="flex min-h-6 items-center gap-2 font-semibold text-ink no-underline hover:underline"
          >
            <Phone className="size-4 text-steel" aria-hidden="true" strokeWidth={1.5} />
            <span className="data">{company.phone}</span>
            <span className="hidden font-normal text-steel lg:inline">
              — {t('common.phoneHours')}
            </span>
          </a>
        </div>
      </div>
    </div>
  );
}
