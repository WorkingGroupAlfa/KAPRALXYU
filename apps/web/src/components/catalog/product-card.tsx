import { useFormatter, useTranslations } from 'next-intl';
import { cn } from '@/lib/cn';
import { approxRoomM2, splitName } from '@/lib/catalog/product-name';
import type { ProductCardDto } from '@/lib/catalog/products';
import { buttonClassName } from '@/components/ui/button';
import { CardActions } from './card-actions';
import { CompareToggle } from './compare-toggle';
import { EnergyClassBadge } from './energy-label';
import { MediaImage } from './media-image';
import { Price } from './price';
import { StockStatus } from './stock-status';

/**
 * Listing card, in the order a buyer decides: which unit and whether it is a complete set, room size /
 * capacity / noise, price, delivery. Refrigerant, efficiency and the rest live on the product page.
 * Every block has a fixed height (title, unit type, model codes, spec strip), so
 * titles, figures, prices and buttons line up across a row whatever the length of the name.
 * The name is the link and covers the card; buttons sit above it (z-10).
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
  const parts = splitName(product.name, product.brandName);
  const { unitKind } = product;
  // An outdoor multi-split unit has no series name: its model code is what tells it from the others.
  const codeTitle = !parts.title && unitKind === 'outdoor' ? product.outdoorModel : null;
  const title = codeTitle ?? parts.title ?? parts.note ?? product.name;
  const model = codeTitle ? null : parts.model;
  const soldOut = product.stock.status === 'sold_out';
  const kw = (value: number) => t('product.spec.kw', { value: format.number(value, 'kw') });
  const room = approxRoomM2(product);
  // The same figures in the same order for every product of a kind, so a row can be compared.
  const specs = [
    product.areaMinM2 && product.areaMaxM2
      ? { label: t('product.spec.area'), value: `${product.areaMinM2}–${product.areaMaxM2} m²` }
      : room
        ? { label: t('product.spec.area'), value: t('product.spec.areaApprox', { m2: room }) }
        : null,
    product.coolingKw
      ? {
          label: t(unitKind === 'outdoor' ? 'product.spec.cooling' : 'product.spec.power'),
          value: kw(product.coolingKw),
        }
      : null,
    product.heatingKw && (unitKind === 'outdoor' || !product.coolingKw)
      ? { label: t('product.spec.heating'), value: kw(product.heatingKw) }
      : null,
    product.noiseIndoorDb
      ? {
          label: t('product.spec.noise'),
          value: t('product.spec.db', { value: product.noiseIndoorDb }),
        }
      : null,
  ].filter((s) => s !== null);

  return (
    <article
      className={cn(
        'group relative flex flex-col overflow-hidden rounded border border-border bg-paper transition-[border-color,box-shadow] hover:border-border-strong hover:shadow-[0_10px_30px_-14px_rgba(20,24,29,0.35)]',
        className,
      )}
      aria-labelledby={`pc-${product.id}`}
    >
      <div className="relative px-5 pt-5">
        <MediaImage
          image={product.image}
          // 1 column under 640 px, 2 up to xl, 3–4 above — mirror that so phones do not
          // download a half-width image for a full-width card.
          sizes="(min-width: 1280px) 300px, (min-width: 640px) 45vw, 100vw"
          priority={priority}
          caption={product.image?.url ? undefined : `[FOTO: ${product.name}]`}
          className="rounded"
        />
        <CompareToggle
          productId={product.id}
          iconOnly
          className="absolute right-3 top-3 z-10 border-transparent bg-transparent text-steel hover:border-border-strong hover:text-ink"
        />
        {product.energyClassCooling || product.energyClassHeating ? (
          <div className="absolute left-3 top-3">
            <EnergyClassBadge
              cooling={product.energyClassCooling}
              heating={product.energyClassHeating}
            />
          </div>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col px-5 pb-5 pt-4">
        <p className="min-h-[1lh] text-sm text-steel">{product.brandName}</p>
        <div className="min-h-[4.75rem]">
          <Heading
            id={`pc-${product.id}`}
            // Accessories have no type line, so their title may take two lines in the same block.
            className={cn(
              'font-body text-lg font-semibold leading-snug',
              unitKind ? 'truncate' : 'line-clamp-2',
              unitKind && title.length > 24 && 'tracking-tight',
            )}
            title={title}
          >
            <a
              href={product.href}
              aria-label={product.name}
              className="no-underline after:absolute after:inset-0 after:content-[''] group-hover:text-frost-strong"
            >
              {title}
            </a>
          </Heading>
          {/* Half of a multi-split system must not be mistaken for a complete set. */}
          {unitKind ? (
            <p
              className={cn(
                'mt-0.5 truncate text-sm',
                unitKind === 'set' ? 'text-steel' : 'font-semibold text-ink',
              )}
            >
              {t(`product.kind.${unitKind}`)}
            </p>
          ) : null}
          {model ? (
            <p className="mt-0.5 truncate text-xs text-steel" title={model}>
              {model}
            </p>
          ) : null}
        </div>

        <div className="@container mt-3 flex min-h-[3.75rem] items-center border-y border-border">
          {specs.length > 0 ? (
            <dl className="flex w-full divide-x divide-border">
              {specs.map((s) => (
                <div
                  key={s.label}
                  className="flex min-w-0 flex-auto flex-col px-3 first:pl-0 last:pr-0 @max-[15rem]:px-1.5"
                >
                  <dt className="truncate text-xs text-steel">{s.label}</dt>
                  <dd className="whitespace-nowrap font-semibold tabular-nums text-ink @max-[15rem]:text-sm">
                    {s.value}
                  </dd>
                </div>
              ))}
            </dl>
          ) : product.compatibleWith ? (
            <dl className="min-w-0">
              <dt className="text-xs text-steel">{t('product.spec.fits')}</dt>
              <dd
                className="truncate text-sm font-semibold text-ink"
                title={product.compatibleWith}
              >
                {product.compatibleWith}
              </dd>
            </dl>
          ) : product.shortDescription && !compact ? (
            <p className="line-clamp-2 text-sm leading-snug text-steel">
              {product.shortDescription}
            </p>
          ) : null}
        </div>

        <div className="mt-auto flex flex-col pt-4">
          <Price
            cents={product.priceCents}
            compareAtCents={product.compareAtPriceCents}
            lowestPrice30dCents={product.lowestPrice30dCents}
            vatRateBp={product.vatRateBp}
            size="lg"
            labels={{
              withVat: t('common.withVat'),
              withoutVat: t('common.withoutVat'),
              lowest30d: t('common.lowestPrice30d'),
            }}
          />
          <StockStatus stock={product.stock} size="sm" className="mt-1 [&_[aria-hidden]]:hidden" />
          <div className="mt-4">
            {soldOut ? (
              <a
                href={`${product.href}#notify`}
                className={buttonClassName('secondary', 'sm', 'relative z-10 min-h-11 w-full')}
              >
                {t('product.notifyShort')}
              </a>
            ) : (
              <CardActions
                item={{
                  variantId: product.variantId,
                  sku: product.sku,
                  name: product.name,
                  brandName: product.brandName,
                  priceCents: product.priceCents,
                }}
              />
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
