import type { Metadata } from 'next';
import { getFormatter, getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound, redirect } from 'next/navigation';
import { getPathname } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { getOrderByNumberAndToken } from '@/lib/checkout/orders';
import { getPaymentRegistry, stripePublishableKey } from '@/lib/checkout/payments';
import { siteUrl } from '@/lib/site';
import { StripePayment } from './stripe-payment';

export const dynamic = 'force-dynamic';

type Props = {
  params: Promise<{ locale: Locale; orderNumber: string }>;
  searchParams: Promise<{ t?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, orderNumber } = await params;
  const t = await getTranslations({ locale, namespace: 'payment' });
  return { title: t('metaTitle', { orderNumber }), robots: { index: false, follow: false } };
}

/**
 * Card / wallet payment for an existing order. The Payment Element runs inside Stripe's iframe;
 * this page only hands over the client secret and the return URL (thank-you page, which polls
 * the webhook-driven status).
 */
export default async function PaymentPage({ params, searchParams }: Props) {
  const { locale, orderNumber } = await params;
  const { t: token } = await searchParams;
  setRequestLocale(locale);
  const order = await getOrderByNumberAndToken(orderNumber, token ?? '');
  if (!order || order.paymentProvider !== 'stripe' || !order.providerPaymentId) notFound();

  const thankYou = `${getPathname({ href: { pathname: '/pokladna/dakujeme/[orderNumber]', params: { orderNumber } }, locale })}?t=${encodeURIComponent(token ?? '')}`;
  if (order.status !== 'AWAITING_PAYMENT' && order.status !== 'PENDING') redirect(thankYou);

  const registry = await getPaymentRegistry();
  const clientSecret = await registry.stripe.getClientSecret(order.providerPaymentId);
  if (!clientSecret) notFound();

  const t = await getTranslations('payment');
  const format = await getFormatter();

  return (
    <div className="container-content py-8 md:py-12">
      <div className="max-w-[40rem]">
        <p className="eyebrow">{t('orderNumber', { orderNumber: order.orderNumber })}</p>
        <h1 className="mt-2">{t('title')}</h1>
        <p className="mt-3 text-steel">
          {t('body', { amount: format.number(order.totalCents / 100, 'currency') })}
        </p>
        <div className="mt-8">
          <StripePayment
            publishableKey={stripePublishableKey}
            clientSecret={clientSecret}
            returnUrl={`${siteUrl}${thankYou}`}
            // Stripe Elements ships sk/en/de but no uk — Ukrainian visitors get the English UI.
            locale={locale === 'uk' ? 'en' : locale}
            amountLabel={format.number(order.totalCents / 100, 'currency')}
          />
        </div>
      </div>
    </div>
  );
}
