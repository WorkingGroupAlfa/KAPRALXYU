import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { getPathname } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { getCheckoutBootstrap } from '@/lib/checkout/summary';
import { getCompany } from '@/lib/settings';
import { buildAlternates } from '@/lib/seo/alternates';
import { ButtonLink } from '@/components/ui/button';
import { CheckoutForm } from './checkout-form';
import { TrackEvent } from '@/components/analytics/track';
import { toEur } from '@/lib/analytics/events';
import { Banners } from '@/components/marketing/banners';

// Personal, cookie-bound page: never prerender.
export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'checkout' });
  return {
    title: t('title'),
    robots: { index: false, follow: false },
    alternates: buildAlternates('/pokladna', locale),
  };
}

/**
 * Single-page checkout: contact → delivery → installation (F-gas, when required) → payment → summary.
 * Guest by default; the sticky order summary is visible on every step.
 */
export default async function CheckoutPage({ params }: Props) {
  const { locale } = await params;

  const company = await getCompany();
  setRequestLocale(locale);
  const t = await getTranslations('checkout');
  const data = await getCheckoutBootstrap(locale);

  if (!data) {
    return (
      <div className="container-content page-gap">
        <h1>{t('title')}</h1>
        <div className="mt-6 max-w-[40rem] rounded border border-border bg-paper p-6">
          <p className="font-semibold">{t('emptyTitle')}</p>
          <p className="mt-2 text-steel">{t('emptyBody')}</p>
          <ButtonLink href="/katalog" className="mt-5">
            {t('toCatalog')}
          </ButtonLink>
        </div>
      </div>
    );
  }

  return (
    <div className="container-content page-gap">
      <h1>{t('title')}</h1>
      <p className="mt-2 max-w-[40rem] text-steel">{t('lead')}</p>
      <Banners placement="checkout" locale={locale} className="mt-6" />
      <CheckoutForm
        cart={data.cart}
        shippingOptions={data.shippingOptions}
        shippingOptionsWithInstallation={data.shippingOptionsWithInstallation}
        paymentOptions={data.paymentOptions}
        tariff={data.tariff}
        hasInstallationServiceInCart={data.installationService !== null}
        installationConfig={data.installationConfig}
        standardVatRateBp={data.standardVatRateBp}
        installationVatRateBp={data.installationVatRateBp}
        links={{
          terms: getPathname({ href: '/obchodne-podmienky', locale }),
          withdrawal: getPathname({ href: '/odstupenie-od-zmluvy', locale }),
          privacy: getPathname({ href: '/ochrana-osobnych-udajov', locale }),
          cart: getPathname({ href: '/kosik', locale }),
        }}
        phone={{ display: company.phone, href: company.phoneHref }}
      />
      <TrackEvent
        event="begin_checkout"
        payload={{
          currency: 'EUR',
          value: toEur(data.cart.subtotalCents),
          items: data.cart.lines.map((l) => ({
            item_id: l.sku,
            item_name: l.name,
            price: toEur(l.unitPriceCents),
            quantity: l.quantity,
          })),
        }}
      />
    </div>
  );
}
