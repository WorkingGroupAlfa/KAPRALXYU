import type { Metadata } from 'next';
import { getFormatter, getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import { getPathname } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { getProductDetailsByIds } from '@/lib/catalog/products';
import { buildAlternates } from '@/lib/seo/alternates';
import { energyClassLabel } from '@/components/catalog/energy-label';
import { MediaImage } from '@/components/catalog/media-image';
import { StockStatus } from '@/components/catalog/stock-status';
import { CompareRemoveButton } from './remove-button';

type Props = {
  params: Promise<{ locale: Locale }>;
  searchParams: Promise<{ ids?: string | string[] }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'compare' });
  return {
    title: t('title'),
    robots: { index: false, follow: true },
    alternates: buildAlternates('/porovnanie', locale),
  };
}

/** Comparison of up to 4 products: sticky header row with names, parameter groups below. */
export default async function ComparePage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const { ids } = await searchParams;
  const list = (Array.isArray(ids) ? ids.join(',') : (ids ?? ''))
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 4);
  const t = await getTranslations();
  const format = await getFormatter();
  const products = await getProductDetailsByIds(list, locale);
  const money = (c: number) => format.number(c / 100, 'currency');

  if (products.length === 0) {
    return (
      <div className="container-content py-12">
        <h1>{t('compare.title')}</h1>
        <p className="mt-4 max-w-[40rem] text-steel">{t('compare.empty')}</p>
        <a
          href={getPathname({ href: '/katalog', locale })}
          className="mt-6 inline-block font-semibold"
        >
          {t('compare.toCatalog')}
        </a>
      </div>
    );
  }

  const attrKeys = [...new Set(products.flatMap((p) => p.attributes.map((a) => a.attrKey)))];
  const groups = [
    'general',
    'power',
    'efficiency',
    'noise',
    'refrigerant',
    'dimensions',
    'features',
  ];
  const rowsByGroup = groups
    .map((g) => ({
      group: g,
      keys: attrKeys.filter((k) =>
        products.some((p) => p.attributes.find((a) => a.attrKey === k)?.groupKey === g),
      ),
    }))
    .filter((g) => g.keys.length);
  const messages = await getMessages();
  const attrLabels = messages.product.attributes as Record<string, string>;
  const groupLabels = messages.product.attributeGroups as Record<string, string>;
  const cols = `minmax(160px, 1fr) repeat(${products.length}, minmax(180px, 1fr))`;

  return (
    <div className="container-content py-8 md:py-12">
      <h1>{t('compare.title')}</h1>
      <p className="mt-2 text-steel">{t('compare.count', { count: products.length, max: 4 })}</p>
      <div
        className="mt-8 overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-frost"
        tabIndex={0}
        role="region"
        aria-label={t('compare.title')}
      >
        <div
          role="table"
          aria-label={t('compare.title')}
          className="min-w-[720px]"
          style={{ display: 'grid', gridTemplateColumns: cols }}
        >
          {/* Sticky header */}
          <div role="rowgroup" className="contents">
            <div role="row" className="contents">
              <div
                role="columnheader"
                className="sticky top-16 z-10 border-b border-border-strong bg-paper p-3 md:top-[72px]"
              />
              {products.map((p) => (
                <div
                  key={p.id}
                  role="columnheader"
                  className="sticky top-16 z-10 flex flex-col gap-2 border-b border-border-strong bg-paper p-3 md:top-[72px]"
                >
                  <div className="w-24">
                    <MediaImage image={p.image} sizes="96px" className="rounded" />
                  </div>
                  <a
                    href={p.href}
                    className="font-semibold leading-tight no-underline hover:underline"
                  >
                    {p.name}
                  </a>
                  <span className="font-display text-lg font-semibold tabular-nums">
                    {money(p.priceCents)}
                  </span>
                  <StockStatus stock={p.stock} size="sm" />
                  <CompareRemoveButton productId={p.id} label={t('compare.remove')} />
                </div>
              ))}
            </div>
          </div>
          <div role="rowgroup" className="contents">
            <div role="row" className="contents">
              <div role="rowheader" className="border-b border-border p-3 text-sm text-steel">
                {t('product.attributes.energy_class_cooling')}
              </div>
              {products.map((p) => (
                <div key={p.id} role="cell" className="data border-b border-border p-3">
                  {p.energyClassCooling ? energyClassLabel(p.energyClassCooling) : '—'}
                  {p.energyClassHeating ? ` / ${energyClassLabel(p.energyClassHeating)}` : ''}
                </div>
              ))}
            </div>
            {rowsByGroup.map((g) => (
              <div key={g.group} className="contents">
                <div role="row" className="contents">
                  <div
                    role="rowheader"
                    className="eyebrow col-span-full border-b border-border bg-surface px-3 pb-2 pt-4"
                    style={{ gridColumn: `1 / span ${products.length + 1}` }}
                  >
                    {groupLabels[g.group] ?? g.group}
                  </div>
                </div>
                {g.keys.map((key) => (
                  <div key={key} role="row" className="contents">
                    <div role="rowheader" className="border-b border-border p-3 text-sm">
                      {attrLabels[key] ?? key.replace(/_/g, ' ')}
                    </div>
                    {products.map((p) => {
                      const a = p.attributes.find((x) => x.attrKey === key);
                      return (
                        <div
                          key={p.id}
                          role="cell"
                          className="data border-b border-border p-3 text-sm"
                        >
                          {a ? (
                            <>
                              {a.value}
                              {a.unit ? <span className="ml-1 text-steel">{a.unit}</span> : null}
                            </>
                          ) : (
                            <span className="text-steel">—</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
