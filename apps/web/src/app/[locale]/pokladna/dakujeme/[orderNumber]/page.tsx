import type { Metadata } from 'next';
import { CheckCircle2, Clock } from 'lucide-react';
import { getFormatter, getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { formatVatRate, renderPayBySquare } from '@karpan/shared';
import type { Locale } from '@/i18n/routing';
import { getOrderByNumberAndToken } from '@/lib/checkout/orders';
import { getCompany } from '@/lib/settings';
import { ButtonLink } from '@/components/ui/button';
import { StatusPoller } from './status-poller';
import { TrackEvent } from '@/components/analytics/track';
import { toEur } from '@/lib/analytics/events';

export const dynamic = 'force-dynamic';

type Props = {
  params: Promise<{ locale: Locale; orderNumber: string }>;
  searchParams: Promise<{ t?: string; redirect_status?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, orderNumber } = await params;
  const t = await getTranslations({ locale, namespace: 'thankYou' });
  return { title: t('metaTitle', { orderNumber }), robots: { index: false, follow: false } };
}

/**
 * Order confirmation. For online payments this is the "checking payment" page: the webhook,
 * not the redirect, marks the order paid, so the page polls the status until it flips.
 */
export default async function ThankYouPage({ params, searchParams }: Props) {
  const { locale, orderNumber } = await params;

  const company = await getCompany();
  const { t: token } = await searchParams;
  setRequestLocale(locale);
  const order = await getOrderByNumberAndToken(orderNumber, token ?? '');
  if (!order) notFound();
  const t = await getTranslations('thankYou');
  const tc = await getTranslations('common');
  const format = await getFormatter();
  const money = (c: number) => format.number(c / 100, 'currency');

  const online = order.paymentProvider === 'stripe' || order.paymentProvider === 'comgate';
  const paid =
    order.status === 'PAID' ||
    order.status === 'PROCESSING' ||
    order.status === 'READY' ||
    order.status === 'SHIPPED' ||
    order.status === 'DELIVERED';
  const awaiting = order.status === 'AWAITING_PAYMENT' || order.status === 'PENDING';
  const bank = order.bankInstructions;
  const qr = bank?.payBySquare ? renderPayBySquare(bank.payBySquare) : null;

  return (
    <div className="container-content py-8 md:py-12">
      <TrackEvent
        event="purchase"
        once={`purchase:${order.orderNumber}`}
        payload={{
          currency: 'EUR',
          transaction_id: order.orderNumber,
          value: toEur(order.totalCents),
          shipping: toEur(order.shippingCents),
          tax: toEur(order.vatCents),
          payment_type: order.paymentProvider ?? undefined,
          items: order.items.map((i) => ({
            item_id: i.sku,
            item_name: i.name,
            price: toEur(i.unitPriceCents),
            quantity: i.quantity,
          })),
        }}
      />
      <div className="max-w-[46rem]">
        <p className="eyebrow">{t('orderNumber', { orderNumber: order.orderNumber })}</p>
        {online && awaiting ? (
          <>
            <h1 className="mt-2 flex items-start gap-3">
              <Clock
                className="mt-1 size-8 shrink-0 text-steel"
                aria-hidden="true"
                strokeWidth={1.5}
              />
              {t('checkingTitle')}
            </h1>
            <p className="mt-3 text-steel">{t('checkingBody')}</p>
            <StatusPoller orderNumber={order.orderNumber} token={token ?? ''} />
          </>
        ) : (
          <>
            <h1 className="mt-2 flex items-start gap-3">
              <CheckCircle2
                className="mt-1 size-8 shrink-0 text-success"
                aria-hidden="true"
                strokeWidth={1.5}
              />
              {paid ? t('paidTitle') : t('receivedTitle')}
            </h1>
            <p className="mt-3 text-steel">{t('emailSent', { email: order.email })}</p>
          </>
        )}

        {order.paymentProvider === 'bank_transfer' && awaiting && bank ? (
          <section
            className="mt-8 rounded border border-border bg-paper p-5"
            aria-labelledby="bank-title"
          >
            <h2 id="bank-title" className="text-xl">
              {t('bank.title')}
            </h2>
            <p className="mt-2 text-sm text-steel">{t('bank.body', { days: 5 })}</p>
            <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
              <dt className="text-steel">{t('bank.amount')}</dt>
              <dd className="data font-semibold">{money(order.totalCents)}</dd>
              <dt className="text-steel">IBAN</dt>
              <dd className="data break-token">{bank.iban.replace(/(.{4})/g, '$1 ').trim()}</dd>
              {bank.bic ? (
                <>
                  <dt className="text-steel">BIC / SWIFT</dt>
                  <dd className="data">{bank.bic}</dd>
                </>
              ) : null}
              <dt className="text-steel">{t('bank.variableSymbol')}</dt>
              <dd className="data font-semibold">{bank.variableSymbol}</dd>
              {bank.accountHolder ? (
                <>
                  <dt className="text-steel">{t('bank.holder')}</dt>
                  <dd>{bank.accountHolder}</dd>
                </>
              ) : null}
              {bank.dueAt ? (
                <>
                  <dt className="text-steel">{t('bank.dueAt')}</dt>
                  <dd className="data">{format.dateTime(new Date(bank.dueAt), 'short')}</dd>
                </>
              ) : null}
            </dl>
            {qr ? (
              <figure className="mt-4">
                <div className="w-40" dangerouslySetInnerHTML={{ __html: qr.svg }} />
                <figcaption className="text-xs text-steel">PAY by square</figcaption>
              </figure>
            ) : (
              <p className="mt-4 text-xs text-steel">{t('bank.qrLater')}</p>
            )}
          </section>
        ) : null}

        {order.paymentProvider === 'cod' ? (
          <p className="mt-6 w-full max-w-none rounded border border-border bg-panel p-4 text-sm">
            {t('cod', { amount: money(order.totalCents) })}
          </p>
        ) : null}

        {order.invoiceNumber ? (
          <p className="mt-6 w-full max-w-none rounded border border-border bg-panel p-4 text-sm">
            {t('invoice.issued', { number: order.invoiceNumber })}{' '}
            <a
              href={`/api/orders/${order.orderNumber}/invoice?t=${encodeURIComponent(token ?? '')}`}
              className="font-semibold"
            >
              {t('invoice.download')}
            </a>
          </p>
        ) : null}

        {order.installChoice ? (
          <p className="mt-6 w-full max-w-none rounded border border-border bg-panel p-4 text-sm">
            {order.installChoice === 'OUR_INSTALLATION'
              ? t('install.OUR_INSTALLATION')
              : order.installChoice === 'OWN_CERTIFIED_INSTALLER'
                ? t('install.OWN_CERTIFIED_INSTALLER', { cert: order.installerCertNumber ?? '' })
                : t('install.CERTIFIED_BUSINESS')}
          </p>
        ) : null}

        <section className="mt-8" aria-labelledby="items-title">
          <h2 id="items-title" className="text-xl">
            {t('itemsTitle')}
          </h2>
          <ul className="mt-3 divide-y divide-border border-y border-border text-sm">
            {order.items.map((i) => (
              <li key={`${i.sku}-${i.name}`} className="flex max-w-none justify-between gap-4 py-2">
                <span>
                  {i.name}
                  <span className="data block text-xs text-steel">
                    {i.quantity} × {money(i.unitPriceCents)} · {i.sku}
                  </span>
                </span>
                <span className="data">{money(i.lineTotalCents)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-3 flex flex-col gap-1 text-sm">
            {order.discountCents > 0 ? (
              <div className="flex justify-between">
                <dt className="text-steel">{t('discount', { code: order.couponCode ?? '' })}</dt>
                <dd className="data">−{money(order.discountCents)}</dd>
              </div>
            ) : null}
            <div className="flex justify-between">
              <dt className="text-steel">{t('shipping')}</dt>
              <dd className="data">{money(order.shippingCents)}</dd>
            </div>
            {order.paymentFeeCents ? (
              <div className="flex justify-between">
                <dt className="text-steel">{t('paymentFee')}</dt>
                <dd className="data">{money(order.paymentFeeCents)}</dd>
              </div>
            ) : null}
            {order.items.some((i) => i.recyclingFeeCents > 0) ? (
              <div className="flex justify-between">
                <dt className="text-steel">{t('recyclingFeeOfWhich')}</dt>
                <dd className="data">
                  {money(order.items.reduce((s, i) => s + i.recyclingFeeCents * i.quantity, 0))}
                </dd>
              </div>
            ) : null}
            {order.vatBreakdown.map((v) => (
              <div key={v.vatRateBp} className="flex justify-between">
                <dt className="text-steel">{t('vat', { rate: formatVatRate(v.vatRateBp) })}</dt>
                <dd className="data">{money(v.vatCents)}</dd>
              </div>
            ))}
            {order.isReverseCharge ? (
              <p className="text-xs text-steel">{t('reverseCharge')}</p>
            ) : null}
            <div className="flex justify-between border-t border-border pt-2 font-semibold">
              <dt>{t('total')}</dt>
              <dd className="font-display text-xl tabular-nums">{money(order.totalCents)}</dd>
            </div>
            <p className="max-w-none text-right text-xs text-steel">{tc('withVat')}</p>
          </dl>
        </section>

        {order.shippingAddress ? (
          <section className="mt-8 text-sm" aria-labelledby="addr-title">
            <h2 id="addr-title" className="text-xl">
              {t('deliveryTitle')}
            </h2>
            <address className="mt-2 not-italic">
              {order.shippingAddress.companyName ? (
                <span className="block font-semibold">{order.shippingAddress.companyName}</span>
              ) : null}
              {order.shippingAddress.firstName} {order.shippingAddress.lastName}
              <br />
              {order.shippingAddress.street} {order.shippingAddress.streetNo}
              <br />
              {order.shippingAddress.postalCode} {order.shippingAddress.city}
              {order.pickupPointName ? (
                <span className="block text-steel">{order.pickupPointName}</span>
              ) : null}
            </address>
          </section>
        ) : null}

        <p className="mt-8 text-sm text-steel">
          {t('questions')}{' '}
          <a
            href={company.phoneHref}
            className="data inline-flex min-h-6 items-center font-semibold text-ink"
          >
            {company.phone}
          </a>{' '}
          · {tc('phoneHours')}
        </p>
        <div className="mt-6">
          <ButtonLink href="/" variant="secondary">
            {t('backHome')}
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}
