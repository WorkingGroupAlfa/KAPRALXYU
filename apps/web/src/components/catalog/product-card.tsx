import { useFormatter, useTranslations } from 'next-intl';
import { cn } from '@/lib/cn';
import type { ProductCardDto } from '@/lib/catalog/products';
import { buttonClassName } from '@/components/ui/button';
import { CardActions } from './card-actions';
import { CompareToggle } from './compare-toggle';
import { EnergyClassBadge } from './energy-label';
import { MediaImage } from './media-image';
import { Price } from './price';
import { StockStatus } from './stock-status';
import { TempAxisMarker } from './temp-axis';

/** Manufacturer codes inside a name: "FTXA35CW + RXA35A", "AR70F12C1AWNEU + AR70F12C1AWXEU". */
const MODEL_CODE = /\b\d?[A-Z]{2,}[A-Z0-9/-]*\d[A-Z0-9/-]*(?:\s*\+\s*[A-Z0-9/-]{4,})*/g;
const REFRIGERANT = /\bR(?:32|290|410A|454B|454C)\b/;

const upperFirst = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

interface NameParts {
  /** Null when the name carries no series (outdoor multi-split units, accessories). */
  title: string | null;
  /** Unit type after the dash: "vnútorná jednotka pre multisplit". */
  note: string | null;
  model: string | null;
  refrigerant: string | null;
}

/**
 * "Daikin Stylish R32 biela FTXA35CW, 3,4 kW — vnútorná jednotka pre multisplit" → title "Stylish
 * biela", note, model codes, refrigerant. Brand and capacity have their own place on the card.
 */
function splitName(name: string, brand: string | null): NameParts {
  const refrigerant = REFRIGERANT.exec(name)?.[0] ?? null;
  const [head = '', ...rest] = name.split(/\s+—\s+/);
  const note = rest.length > 0 ? upperFirst(rest.join(' — ')) : null;
  // The longest match: "AR35 R32 AR12TXHQASINEU + AR12TXHQASIXEU" → the order codes, not the series.
  const model =
    (head.match(MODEL_CODE) ?? []).sort((a, b) => b.length - a.length)[0]?.trim() ?? null;
  let title = head.replace(/,?\s*\d+(?:[.,]\d+)?\s*(?:kW|кВт)(?=\s|$)/i, ' ');
  if (model) title = title.replace(model, ' ').replace(REFRIGERANT, ' ');
  if (brand && title.toLowerCase().startsWith(`${brand.toLowerCase()} `))
    title = title.slice(brand.length);
  title = title
    .replace(/\bSeries\b/, ' ')
    .replace(/\s+/g, ' ')
    .replace(/\s+,/g, ',')
    .replace(/^[\s,–-]+|[\s,–-]+$/g, '');
  if (title.length >= 3) return { title: upperFirst(title), note, model, refrigerant };
  if (note) return { title: null, note, model, refrigerant };
  return { title: name, note: null, model: null, refrigerant };
}

/**
 * Listing card. Every block has a fixed height (title, unit type, model codes, spec strip), so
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
  const { model, refrigerant } = parts;
  const kw = product.coolingKw ?? product.heatingKw;
  // No series name: an outdoor multi-split unit (has a capacity) or an accessory (its type is the title).
  const outdoor = !parts.title && kw !== null;
  const title = parts.title ?? (outdoor ? t('product.outdoorUnit') : (parts.note ?? product.name));
  const note = outdoor
    ? t('product.forMultisplit')
    : parts.title
      ? (parts.note ?? (model?.includes('+') ? t('product.fullSet') : null))
      : null;
  const soldOut = product.stock.status === 'sold_out';
  const specs = [
    kw ? { label: t('product.spec.power'), value: `${format.number(kw, 'kw')} kW` } : null,
    product.noiseIndoorDb
      ? {
          label: t('product.spec.noise'),
          value: `${t('product.from')} ${product.noiseIndoorDb} dB`,
        }
      : null,
    product.areaMinM2 && product.areaMaxM2
      ? { label: t('product.spec.area'), value: `${product.areaMinM2}–${product.areaMaxM2} m²` }
      : null,
    (product.refrigerantType ?? refrigerant)
      ? { label: t('product.spec.refrigerant'), value: product.refrigerantType ?? refrigerant }
      : null,
  ]
    .filter((s) => s !== null)
    .slice(0, 3);

  return (
    <article
      className={cn(
        'group relative flex flex-col overflow-hidden rounded border border-border bg-paper transition-[border-color,box-shadow] hover:border-border-strong hover:shadow-[0_10px_30px_-14px_rgba(20,24,29,0.35)]',
        className,
      )}
      aria-labelledby={`pc-${product.id}`}
    >
      <TempAxisMarker mode={product.mode} />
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
          className="absolute right-3 top-3 z-10 border-border text-steel hover:text-ink"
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
        <p className="eyebrow min-h-[1lh]">{product.brandName}</p>
        <div className="mt-1 min-h-[4.75rem]">
          <Heading
            id={`pc-${product.id}`}
            // Without a type line (accessories) the title may take two lines in the same block.
            className={cn(
              'font-body text-lg font-semibold leading-snug',
              note ? 'truncate' : 'line-clamp-2',
              note && title.length > 24 && 'tracking-tight',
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
          {note ? <p className="mt-0.5 truncate text-sm text-steel">{note}</p> : null}
          {model ? (
            <p className="data mt-1 truncate text-xs text-steel" title={model}>
              {model}
            </p>
          ) : null}
        </div>

        {specs.length > 0 ? (
          <dl className="mt-4 flex min-h-[3.75rem] items-center divide-x divide-border border-y border-border">
            {specs.map((s) => (
              <div key={s.label} className="flex min-w-0 flex-1 flex-col px-3 first:pl-0 last:pr-0">
                <dt className="truncate text-xs text-steel">{s.label}</dt>
                <dd className="whitespace-nowrap font-semibold tabular-nums text-ink">{s.value}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <div className="mt-4 flex min-h-[3.75rem] items-center border-y border-border">
            {product.shortDescription && !compact ? (
              <p className="line-clamp-2 text-sm leading-snug text-steel">
                {product.shortDescription}
              </p>
            ) : null}
          </div>
        )}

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
          <StockStatus stock={product.stock} size="sm" className="mt-1" />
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
