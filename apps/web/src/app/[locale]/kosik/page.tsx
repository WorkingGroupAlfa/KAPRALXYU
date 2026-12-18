import type { Metadata } from 'next';
import { ArrowLeft, Phone, ShieldCheck, Undo2 } from 'lucide-react';
import { getFormatter, getTranslations, setRequestLocale } from 'next-intl/server';
import { formatVatRate } from '@karpan/shared';
import { getPathname } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { getCart } from '@/lib/cart/queries';
import { getCompany } from '@/lib/settings';
import { buildAlternates } from '@/lib/seo/alternates';
import { MediaImage } from '@/components/catalog/media-image';
import { ButtonLink } from '@/components/ui/button';
import { CartLineControls } from './line-controls';
import { CouponForm } from './coupon-form';

// The cart is personal (cookie session): never prerender or cache it.
export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'cart' });
  return {
    title: t('title'),
    robots: { index: false, follow: false },
    alternates: buildAlternates('/kosik', locale),
  };
}

/**
 * Cart: server-rendered from the cookie session. Quantities and removal are Server Actions
 * (progressively enhanced buttons). Checkout itself arrives in phase 3.
 */
export default async function CartPage({ params }: Props) {
  const { locale } = await params;

  const company = await getCompany();
  setRequestLocale(locale);
  const t = await getTranslations('cart');
  const tc = await getTranslations('common');
  const format = await getFormatter();
  const cart = await getCart(locale);
  const money = (c: number) => format.number(c / 100, 'currency');

  if (!cart || cart.lines.length === 0) {
    return (
      <div className="container-content page-gap">
        <h1>{t('title')}</h1>
        <div className="mt-6 max-w-[40rem] rounded border border-border bg-paper p-6">
          <p className="font-semibold">{t('empty.title')}</p>
          <p className="mt-2 text-steel">{t('empty.body')}</p>
          <ButtonLink href="/katalog" className="mt-5">
            {t('empty.cta')}
          </ButtonLink>
        </div>
      </div>
    );
  }

  return (
    <div className="container-content page-gap">
      <h1>{t('title')}</h1>
      <div className="mt-6 grid gap-8 lg:gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <ul className="flex flex-col divide-y divide-border border-y border-border">
            {cart.lines.map((line) => (
              <li
                key={line.id}
                className="grid grid-cols-[80px_1fr] gap-x-4 gap-y-3 py-5 sm:grid-cols-[96px_1fr_auto] sm:gap-x-6"
              >
                <div className="w-20 sm:w-24">
                  <MediaImage image={line.image} sizes="96px" className="rounded" />
                </div>
                <div className="min-w-0">
                  <a href={line.href} className="font-semibold no-underline hover:underline">
                    {line.name}
                  </a>
                  {line.variantLabel ? (
                    <p className="text-sm text-steel">{line.variantLabel}</p>
                  ) : null}
                  <p className="data break-token mt-1 text-sm text-steel">SKU {line.sku}</p>
                  {line.configuration ? (
                    <p className="mt-1 text-sm text-steel">
                      {t('installationConfig', {
                        pipe: String(line.configuration['pipeLengthM'] ?? ''),
                        floor: String(line.configuration['floor'] ?? ''),
                      })}
                    </p>
                  ) : null}
                  {line.requiresCertifiedInstall ? (
                    <p className="mt-2 text-sm text-steel">{t('fgasLine')}</p>
                  ) : null}
                  <div className="mt-3">
                    <CartLineControls
                      itemId={line.id}
                      quantity={line.quantity}
                      max={line.available ?? 20}
                      isService={line.isService}
                    />
                  </div>
                </div>
                <div className="col-start-2 sm:col-start-auto sm:text-right">
                  <p className="font-display text-lg font-semibold tabular-nums">
                    {money(line.lineTotalCents)}
                  </p>
                  {line.quantity > 1 ? (
                    <p className="data text-sm text-steel">
                      {line.quantity} × {money(line.unitPriceCents)}
                    </p>
                  ) : null}
                  {line.recyclingFeeCents ? (
                    <p className="mt-1 text-sm text-steel">
                      {t('recyclingFeeIncluded', {
                        amount: money(line.recyclingFeeCents * line.quantity),
                      })}
                    </p>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
          <a
            href={getPathname({ href: '/katalog', locale })}
            className="mt-4 inline-flex min-h-10 items-center gap-2 font-semibold no-underline hover:underline"
          >
            <ArrowLeft className="size-4" aria-hidden="true" strokeWidth={1.5} />
            {t('continueShopping')}
          </a>
        </div>

        <aside className="lg:col-span-4" aria-label={t('summary')}>
          <div className="rounded border border-border bg-paper p-4 sm:p-6 lg:sticky lg:top-24">
            <h2 className="text-lg">{t('summary')}</h2>
            <dl className="mt-4 flex flex-col gap-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-steel">{t('net')}</dt>
                <dd className="data">{money(cart.netCents)}</dd>
              </div>
              {cart.vatBreakdown.map((v) => (
                <div key={v.vatRateBp} className="flex justify-between">
                  <dt className="text-steel">{t('vat', { rate: formatVatRate(v.vatRateBp) })}</dt>
                  <dd className="data">{money(v.vatCents)}</dd>
                </div>
              ))}
              {cart.recyclingFeesCents ? (
                <div className="flex justify-between">
                  <dt className="text-steel">{t('recyclingFeeOfWhich')}</dt>
                  <dd className="data">{money(cart.recyclingFeesCents)}</dd>
                </div>
              ) : null}
              {cart.discountCents > 0 && cart.coupon ? (
                <div className="flex justify-between">
                  <dt className="text-steel">{t('coupon.discount', { code: cart.coupon.code })}</dt>
                  <dd className="data">−{money(cart.discountCents)}</dd>
                </div>
              ) : null}
              <div className="flex justify-between">
                <dt className="text-steel">{t('shipping')}</dt>
                <dd className="text-steel">
                  {cart.coupon?.valid && cart.coupon.freeShipping
                    ? t('coupon.freeShipping')
                    : t('shippingAtCheckout')}
                </dd>
              </div>
            </dl>
            <CouponForm
              applied={
                cart.coupon
                  ? { code: cart.coupon.code, valid: cart.coupon.valid, reason: cart.coupon.reason }
                  : null
              }
            />
            <div className="mt-4 flex items-baseline justify-between border-t border-border pt-4">
              <span className="font-semibold">{t('total')}</span>
              <span className="font-display text-2xl font-semibold tabular-nums">
                {money(cart.subtotalCents - cart.discountCents)}
              </span>
            </div>
            <p className="text-right text-xs text-steel">{tc('withVat')}</p>
            {cart.requiresInstallChoice ? (
              <p className="mt-4 rounded border border-border bg-surface p-3 text-sm">
                {t('fgasNotice')}
              </p>
            ) : null}
            <ButtonLink href="/pokladna" size="lg" fullWidth className="mt-5">
              {t('checkout')}
            </ButtonLink>
            <ul className="mt-5 flex flex-col gap-2 text-sm text-steel">
              <li className="flex items-center gap-2">
                <Undo2 className="size-4" aria-hidden="true" strokeWidth={1.5} />
                {t('trust.returns')}
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="size-4" aria-hidden="true" strokeWidth={1.5} />
                {t('trust.payment')}
              </li>
              <li className="flex items-center gap-2">
                <Phone className="size-4" aria-hidden="true" strokeWidth={1.5} />
                <a
                  href={company.phoneHref}
                  className="data inline-flex min-h-6 items-center font-semibold text-ink no-underline hover:underline"
                >
                  {company.phone}
                </a>
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
