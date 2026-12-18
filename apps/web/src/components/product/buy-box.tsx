'use client';

import * as React from 'react';
import { ChevronDown, ShoppingCart } from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';
import { toast } from 'sonner';
import {
  FLOORS,
  PIPE_LENGTHS_M,
  quoteInstallation,
  type InstallationInput,
  type InstallationTariff,
} from '@karpan/shared';
import { useRouter } from '@/i18n/navigation';
import { cn } from '@/lib/cn';
import { addToCart } from '@/lib/cart/actions';
import { useTrack } from '@/components/analytics/track';
import { toEur } from '@/lib/analytics/events';
import type { ProductDetailDto, VariantDto } from '@/lib/catalog/products';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Select } from '@/components/ui/select';
import { Price } from '@/components/catalog/price';
import { StockStatus } from '@/components/catalog/stock-status';

/**
 * First-screen purchase block: variant choice, price, availability, "Pridať do košíka" and the
 * "Cena s montážou" panel — the second most important element after the price. The panel is
 * visually attached to the CTA, not a section somewhere below.
 */
export function BuyBox({
  product,
  tariff,
  installationVariantId,
}: {
  product: ProductDetailDto;
  tariff: InstallationTariff;
  /** Variant id of the paired installation service (REQUIRED_SERVICE relation), if any. */
  installationVariantId: string | null;
}) {
  const t = useTranslations();
  const format = useFormatter();
  const router = useRouter();
  const track = useTrack();
  const [variant, setVariant] = React.useState<VariantDto>(
    product.variants.find((v) => v.isDefault) ?? product.variants[0]!,
  );
  const [pending, startTransition] = React.useTransition();
  const [panelOpen, setPanelOpen] = React.useState(false);
  const [install, setInstall] = React.useState<InstallationInput>({
    pipeLengthM: 3,
    floor: '1',
    condensatePump: false,
  });
  const panelId = React.useId();

  const soldOut = variant.stock.status === 'sold_out';
  const canInstall = product.requiresCertifiedInstall && installationVariantId !== null;
  const quote = quoteInstallation(variant.priceCents, install, tariff);
  const money = (c: number) => format.number(c / 100, 'currency');
  // The cheapest standard installation the tariff allows: an honest "from" before any choice is made.
  const fromCents = quoteInstallation(
    variant.priceCents,
    { pipeLengthM: 3, floor: '1', condensatePump: false },
    tariff,
  ).totalCents;

  const add = (withInstallation: boolean) => {
    startTransition(async () => {
      const result = await addToCart({
        variantId: variant.id,
        quantity: 1,
        ...(withInstallation && installationVariantId
          ? { installationVariantId, installation: install }
          : {}),
      });
      if (result.ok) {
        window.dispatchEvent(new Event('terra:cart'));
        // quote.totalCents already contains the device price — the installation share is the rest.
        const installationCents = withInstallation ? quote.totalCents - quote.deviceCents : 0;
        track('add_to_cart', {
          currency: 'EUR',
          value: toEur(variant.priceCents + installationCents),
          items: [
            {
              item_id: variant.sku,
              item_name: product.name,
              item_brand: product.brandName ?? undefined,
              price: toEur(variant.priceCents),
              quantity: 1,
            },
            ...(installationCents > 0 && installationVariantId
              ? [
                  {
                    item_id: installationVariantId,
                    item_name: t('installation.total'),
                    price: toEur(installationCents),
                    quantity: 1,
                  },
                ]
              : []),
          ],
        });
        toast(t('cart.added'), {
          action: { label: t('cart.goToCart'), onClick: () => router.push('/kosik') },
        });
      } else {
        toast(
          t(
            `cart.errors.${result.code === 'INSUFFICIENT_STOCK' ? 'insufficientStock' : 'generic'}`,
          ),
        );
      }
    });
  };

  return (
    <div className="flex flex-col gap-5">
      {product.variants.length > 1 ? (
        <fieldset>
          <legend className="mb-2 text-sm font-semibold">
            {product.variants[0]?.options[0]?.key === 'color'
              ? t('product.color')
              : t('product.variant')}
          </legend>
          <div className="flex flex-wrap gap-2">
            {product.variants.map((v) => (
              <label
                key={v.id}
                className={cn(
                  'flex min-h-10 cursor-pointer items-center gap-2 rounded border bg-paper px-3 text-sm',
                  v.id === variant.id ? 'border-ink' : 'border-border-strong hover:border-ink',
                )}
              >
                <input
                  type="radio"
                  name="variant"
                  value={v.id}
                  checked={v.id === variant.id}
                  onChange={() => setVariant(v)}
                  className="accent-frost"
                />
                {v.options.map((o) => o.value).join(', ') || v.sku}
                {v.stock.status === 'sold_out' ? (
                  <span className="text-steel">({t('stock.soldOut')})</span>
                ) : null}
              </label>
            ))}
          </div>
        </fieldset>
      ) : null}

      <div className="flex flex-col gap-3">
        <Price
          cents={variant.priceCents}
          compareAtCents={variant.compareAtPriceCents}
          lowestPrice30dCents={variant.lowestPrice30dCents}
          vatRateBp={variant.vatRateBp}
          showNet
          size="xl"
          labels={{
            withVat: t('common.withVat'),
            withoutVat: t('common.withoutVat'),
            lowest30d: t('common.lowestPrice30d'),
          }}
        />
        {variant.recyclingFeeCents ? (
          <p className="text-sm text-steel">
            {t('product.recyclingFee', { amount: money(variant.recyclingFeeCents) })}
          </p>
        ) : null}
        <StockStatus stock={variant.stock} className="[&_[aria-hidden]]:hidden" />
      </div>

      {!soldOut ? (
        <div className="flex flex-col gap-2">
          <Button size="lg" fullWidth loading={pending} onClick={() => add(false)}>
            <ShoppingCart className="size-5" aria-hidden="true" strokeWidth={1.5} />
            {t('product.addToCart')}
          </Button>
          {canInstall ? (
            <Button
              variant="secondary"
              size="lg"
              fullWidth
              className="max-sm:px-3 max-sm:text-base"
              aria-expanded={panelOpen}
              aria-controls={panelId}
              onClick={() => setPanelOpen((o) => !o)}
            >
              {t('product.withInstallationFrom', { amount: money(fromCents) })}
              <ChevronDown
                className={cn('size-5 shrink-0 transition-transform', panelOpen && 'rotate-180')}
                aria-hidden="true"
                strokeWidth={1.5}
              />
            </Button>
          ) : null}
          {product.requiresCertifiedInstall ? (
            <p className="text-sm text-steel">
              {t(canInstall ? 'product.install.standard' : 'product.install.survey')}
            </p>
          ) : null}
        </div>
      ) : null}

      {canInstall && panelOpen ? (
        <section
          id={panelId}
          className="rounded border border-border bg-panel p-4"
          aria-label={t('product.priceWithInstallation')}
        >
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label={t('installation.pipeLength')}>
              <Select
                value={String(install.pipeLengthM)}
                onChange={(e) =>
                  setInstall({
                    ...install,
                    pipeLengthM: Number(e.target.value) as InstallationInput['pipeLengthM'],
                  })
                }
                options={PIPE_LENGTHS_M.map((m) => ({ value: String(m), label: `${m} m` }))}
                className="bg-paper"
              />
            </Field>
            <Field label={t('installation.floor')}>
              <Select
                value={install.floor}
                onChange={(e) =>
                  setInstall({ ...install, floor: e.target.value as InstallationInput['floor'] })
                }
                options={FLOORS.map((f) => ({
                  value: f,
                  label: f === '0' ? t('installation.groundFloor') : f,
                }))}
                className="bg-paper"
              />
            </Field>
            <div className="flex flex-col gap-1.5">
              <span className="text-sm font-semibold">{t('installation.drainage')}</span>
              <label className="flex min-h-12 cursor-pointer items-center gap-2 text-base">
                <input
                  type="checkbox"
                  checked={install.condensatePump}
                  onChange={(e) => setInstall({ ...install, condensatePump: e.target.checked })}
                  className="size-5 shrink-0 accent-frost"
                />
                {t('installation.condensatePump')}
              </label>
            </div>
          </div>
          <dl className="mt-4 divide-y divide-border border-y border-border text-sm">
            {quote.lines.map((line) => (
              <div key={line.key} className="flex justify-between py-2">
                <dt className="text-steel">{t(`installation.lines.${line.key}`)}</dt>
                <dd className="tabular-nums">{money(line.cents)}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-sm font-semibold">{t('installation.total')}</p>
              <p className="font-display text-3xl font-semibold tabular-nums">
                {money(quote.totalCents)}
              </p>
              <p className="text-sm text-steel">{t('common.withVat')}</p>
            </div>
            <Button variant="ember" size="lg" loading={pending} onClick={() => add(true)}>
              {t('product.orderWithInstallation')}
            </Button>
          </div>
          <p className="mt-3 text-sm text-steel">{t('installation.note')}</p>
        </section>
      ) : null}
    </div>
  );
}
