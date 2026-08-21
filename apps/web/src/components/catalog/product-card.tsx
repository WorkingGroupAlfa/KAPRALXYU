import { useFormatter, useTranslations } from 'next-intl';
import { cn } from '@/lib/cn';
import type { ProductCardDto } from '@/lib/catalog/products';
import { CompareToggle } from './compare-toggle';
import { EnergyClassBadge } from './energy-label';
import { MediaImage } from './media-image';
import { Price } from './price';
import { StockStatus } from './stock-status';
import { TempAxisMarker } from './temp-axis';

/**
 * Listing card: photo, name, key parameter (kW + area), energy class, price incl. VAT,
 * availability with a number, delivery time, compare. Whole card is one link (name),
 * secondary controls stay outside the anchor for keyboard users.
 */
export function ProductCard({
  product,
  priority,
  className,
  compact,
  headingLevel: Heading = 'h3',
}: {
  product: ProductCardDto;
  priority?: boolean;
  className?: string;
  compact?: boolean;
  /** Listing pages (h1 → cards) use h2; sections inside other pages keep h3. */
  headingLevel?: 'h2' | 'h3';
}) {
  const t = useTranslations();
  const format = useFormatter();
  const kw = product.coolingKw ?? product.heatingKw;
  const areaLabel =
    product.areaMinM2 && product.areaMaxM2
      ? t('product.forArea', { min: product.areaMinM2, max: product.areaMaxM2 })
      : null;
  const soldOut = product.stock.status === 'sold_out';

  return (
    <article
      className={cn(
        'group relative flex flex-col rounded border border-border bg-paper transition-colors hover:border-ink',
        className,
      )}
      aria-labelledby={`pc-${product.id}`}
    >
      <TempAxisMarker mode={product.mode} className="rounded-t" />
      <div className="p-4">
        <MediaImage
          image={product.image}
          // 1 column under 640 px, 2 up to xl, 3–4 above — mirror that so phones do not
          // download a half-width image for a full-width card.
          sizes="(min-width: 1280px) 300px, (min-width: 640px) 45vw, 100vw"
          priority={priority}
          caption={product.image?.url ? undefined : `[FOTO: ${product.name}]`}
          className="rounded"
        />
      </div>
      <div className="flex flex-1 flex-col gap-3 px-4 pb-4">
        {product.brandName ? <span className="eyebrow">{product.brandName}</span> : null}
        <Heading id={`pc-${product.id}`} className="font-body text-base font-semibold leading-snug">
          <a
            href={product.href}
            className="no-underline after:absolute after:inset-0 after:content-[''] hover:underline"
          >
            {product.name}
          </a>
        </Heading>
        {kw ? (
          <p className="data flex flex-wrap items-baseline gap-x-2 text-base">
            <span className="text-lg font-medium">{format.number(kw, 'kw')} kW</span>
            {areaLabel ? <span className="text-steel">{areaLabel}</span> : null}
          </p>
        ) : product.shortDescription && !compact ? (
          <p className="line-clamp-2 text-sm text-steel">{product.shortDescription}</p>
        ) : null}
        <div className="flex flex-wrap items-center gap-2">
          <EnergyClassBadge
            cooling={product.energyClassCooling}
            heating={product.energyClassHeating}
          />
          {product.noiseIndoorDb ? (
            <span className="data text-sm text-steel">
              {t('product.from')} {product.noiseIndoorDb} dB
            </span>
          ) : null}
        </div>
        <div className="mt-auto flex flex-col gap-3 pt-2">
          <Price
            cents={product.priceCents}
            compareAtCents={product.compareAtPriceCents}
            lowestPrice30dCents={product.lowestPrice30dCents}
            vatRateBp={product.vatRateBp}
            labels={{
              withVat: t('common.withVat'),
              withoutVat: t('common.withoutVat'),
              lowest30d: t('common.lowestPrice30d'),
            }}
          />
          <StockStatus stock={product.stock} size="sm" />
          <div className="relative z-10 flex items-center gap-2">
            <CompareToggle productId={product.id} />
            {soldOut ? (
              <a
                href={`${product.href}#notify`}
                className="inline-flex min-h-6 items-center text-sm font-semibold no-underline hover:underline"
              >
                {t('product.notifyShort')}
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
}
