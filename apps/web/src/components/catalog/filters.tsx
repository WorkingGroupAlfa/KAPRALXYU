'use client';

import * as React from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { usePathname, useRouter } from 'next/navigation';
import type { EnergyClass } from '@karpan/db';
import { cn } from '@/lib/cn';
import { fieldFocusClassName } from '@/components/ui/field';
import { energyClassLabel } from '@/lib/catalog/energy-class';
import {
  KW_STEPS,
  NOISE_STEPS,
  serializeFilters,
  SORT_OPTIONS,
  type ListingFilters,
} from '@/lib/catalog/filter-query';
import { usePendingBar } from '@/components/ui/fast-link';
import type { ListingResult } from '@/lib/catalog/products';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { Sheet } from '@/components/ui/sheet';

/**
 * The only client island on category pages. Every change is written to the URL
 * (router.replace) and the server re-renders the listing — no client-side data fetching.
 */

interface FiltersProps {
  filters: ListingFilters;
  facets: ListingResult['facets'];
  total: number;
}

/** Filter groups: a hairline between them, options close together so a group reads as one block. */
const groupClass = 'flex flex-col border-t border-border py-4 first:border-t-0 first:pt-0';
/** Floated, so the legend sits inside the padding instead of on the fieldset border. */
const legendClass = 'float-left mb-1 w-full font-semibold';

export function Filters(props: FiltersProps) {
  const t = useTranslations('catalog.filters');
  const [open, setOpen] = React.useState(false);
  const activeCount = countActive(props.filters);
  return (
    <>
      {/* Desktop: sidebar */}
      <aside className="hidden lg:block" aria-label={t('title')}>
        <FilterForm {...props} />
      </aside>
      {/* Mobile: button + sheet */}
      <div className="flex min-w-0 items-center gap-3 lg:hidden">
        <Button
          variant="secondary"
          size="md"
          className="shrink-0"
          onClick={() => setOpen(true)}
          aria-haspopup="dialog"
          aria-expanded={open}
        >
          <SlidersHorizontal className="size-4" aria-hidden="true" strokeWidth={1.5} />
          {t('title')}
          {activeCount > 0 ? (
            <span className="data rounded bg-frost px-1.5 text-xs text-paper">{activeCount}</span>
          ) : null}
        </Button>
        <SortSelect filters={props.filters} className="ml-auto min-w-0" />
        <Sheet
          open={open}
          onOpenChange={setOpen}
          title={t('title')}
          side="bottom"
          footer={
            <Button fullWidth onClick={() => setOpen(false)}>
              {t('show', { count: props.total })}
            </Button>
          }
        >
          <FilterForm {...props} />
        </Sheet>
      </div>
    </>
  );
}

function countActive(f: ListingFilters): number {
  return [
    f.kw,
    f.price,
    f.brand?.length,
    f.class?.length,
    f.noise,
    f.stock,
    f.inverter,
    f.wifi,
    f.refrigerant,
  ].filter(Boolean).length;
}

/**
 * The chosen filters show at once, before the new listing arrives; a slow answer also gets the
 * progress line at the top.
 */
function useApply(filters: ListingFilters) {
  const router = useRouter();
  const pathname = usePathname();
  const [shown, setShown] = React.useOptimistic(filters);
  const [pending, startTransition] = React.useTransition();
  usePendingBar(pending);
  const apply = (next: Omit<ListingFilters, 'page'>) => {
    startTransition(() => {
      setShown({ ...next, page: 1 });
      router.replace(`${pathname}${serializeFilters({ ...next, page: 1 })}`, { scroll: false });
    });
  };
  return [shown, apply] as const;
}

export function SortSelect({
  filters: current,
  className,
}: {
  filters: ListingFilters;
  className?: string;
}) {
  const t = useTranslations('catalog.sort');
  const [filters, apply] = useApply(current);
  const id = React.useId();
  return (
    <div className={cn('flex min-w-0 items-center gap-2', className)}>
      <label htmlFor={id} className="sr-only shrink-0 text-sm text-steel sm:not-sr-only">
        {t('label')}
      </label>
      <Select
        id={id}
        value={filters.sort}
        onChange={(e) => apply({ ...filters, sort: e.target.value as ListingFilters['sort'] })}
        options={SORT_OPTIONS.map((o) => ({ value: o, label: t(o) }))}
        className="lg:h-10"
      />
    </div>
  );
}

function FilterForm({ filters: current, facets }: FiltersProps) {
  const locale = useLocale();
  const t = useTranslations('catalog.filters');
  const [filters, apply] = useApply(current);
  const set = (patch: Partial<ListingFilters>) => apply({ ...filters, ...patch });
  const activeCount = countActive(filters);

  const toggleIn = <T extends string>(list: T[] | undefined, value: T): T[] | undefined => {
    const current = list ?? [];
    const next = current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
    return next.length ? next : undefined;
  };

  return (
    <form className="flex flex-col" onSubmit={(e) => e.preventDefault()}>
      {activeCount > 0 ? (
        <button
          type="button"
          onClick={() => apply({ sort: filters.sort })}
          className="mb-4 inline-flex min-h-10 items-center gap-1 self-start text-sm font-semibold link-fill"
        >
          <X className="size-4" aria-hidden="true" strokeWidth={1.5} />
          {t('reset')} ({activeCount})
        </button>
      ) : null}

      {facets.kwRange ? (
        <fieldset className={groupClass}>
          <legend className={legendClass}>{t('capacity')}</legend>
          {KW_STEPS.filter(
            (s) => facets.kwRange && s.max >= facets.kwRange.min && s.min <= facets.kwRange.max,
          ).map((s) => {
            const checked = filters.kw?.min === s.min && filters.kw?.max === s.max;
            return (
              <label
                key={s.label}
                className="link-fill flex min-h-11 cursor-pointer items-center gap-3 text-base lg:min-h-9"
              >
                <input
                  type="radio"
                  name="kw"
                  checked={checked}
                  onChange={() => set({ kw: checked ? undefined : { min: s.min, max: s.max } })}
                  onClick={() => checked && set({ kw: undefined })}
                  className="size-5 shrink-0 accent-frost"
                />
                <span className="data">
                  {s.label} {locale === 'uk' ? 'кВт' : 'kW'}
                </span>
              </label>
            );
          })}
        </fieldset>
      ) : null}

      <fieldset className={groupClass}>
        <legend className={legendClass}>{t('availability')}</legend>
        <label className="link-fill flex min-h-11 cursor-pointer items-center gap-3 text-base lg:min-h-9">
          <input
            type="checkbox"
            checked={Boolean(filters.stock)}
            onChange={(e) => set({ stock: e.target.checked ? true : undefined })}
            className="size-5 shrink-0 accent-frost"
          />
          {t('inStockOnly')}
        </label>
      </fieldset>

      {facets.priceRange ? (
        <fieldset className={groupClass}>
          <legend className={legendClass}>{t('price')}</legend>
          <div className="flex items-end gap-2">
            <PriceInput
              label={t('from')}
              placeholder={String(facets.priceRange.min)}
              value={filters.price?.min ?? ''}
              min={facets.priceRange.min}
              max={facets.priceRange.max}
              onCommit={(v) =>
                set({
                  price: {
                    min: v ?? facets.priceRange!.min,
                    max: filters.price?.max ?? facets.priceRange!.max,
                  },
                })
              }
            />
            <span aria-hidden="true" className="pb-2">
              –
            </span>
            <PriceInput
              label={t('to')}
              placeholder={String(facets.priceRange.max)}
              value={filters.price?.max ?? ''}
              min={facets.priceRange.min}
              max={facets.priceRange.max}
              onCommit={(v) =>
                set({
                  price: {
                    min: filters.price?.min ?? facets.priceRange!.min,
                    max: v ?? facets.priceRange!.max,
                  },
                })
              }
            />
          </div>
        </fieldset>
      ) : null}

      {facets.brands.length > 1 ? (
        <fieldset className={groupClass}>
          <legend className={legendClass}>{t('brand')}</legend>
          {facets.brands.map((b) => (
            <label
              key={b.slug}
              className="link-fill flex min-h-11 cursor-pointer items-center gap-3 text-base lg:min-h-9"
            >
              <input
                type="checkbox"
                checked={filters.brand?.includes(b.slug) ?? false}
                onChange={() => set({ brand: toggleIn(filters.brand, b.slug) })}
                className="size-5 shrink-0 accent-frost"
              />
              {b.name} <span className="data text-sm text-steel">({b.count})</span>
            </label>
          ))}
        </fieldset>
      ) : null}

      {facets.classes.length > 1 ? (
        <fieldset className={groupClass}>
          <legend className={legendClass}>{t('energyClass')}</legend>
          {facets.classes.map((c) => (
            <label
              key={c.value}
              className="link-fill flex min-h-11 cursor-pointer items-center gap-3 text-base lg:min-h-9"
            >
              <input
                type="checkbox"
                checked={filters.class?.includes(c.value as never) ?? false}
                onChange={() =>
                  set({
                    class: toggleIn(
                      filters.class as EnergyClass[] | undefined,
                      c.value,
                    ) as ListingFilters['class'],
                  })
                }
                className="size-5 shrink-0 accent-frost"
              />
              <span className="data">{energyClassLabel(c.value)}</span>{' '}
              <span className="data text-sm text-steel">({c.count})</span>
            </label>
          ))}
        </fieldset>
      ) : null}

      <fieldset className={groupClass}>
        <legend className={legendClass}>{t('noise')}</legend>
        {NOISE_STEPS.map((n) => (
          <label
            key={n}
            className="link-fill flex min-h-11 cursor-pointer items-center gap-3 text-base lg:min-h-9"
          >
            <input
              type="radio"
              name="noise"
              checked={filters.noise === n}
              onChange={() => set({ noise: n })}
              onClick={() => filters.noise === n && set({ noise: undefined })}
              className="size-5 shrink-0 accent-frost"
            />
            <span className="data">
              ≤ {n} {locale === 'uk' ? 'дБ' : 'dB'}
            </span>
          </label>
        ))}
      </fieldset>

      <fieldset className={groupClass}>
        <legend className={legendClass}>{t('features')}</legend>
        <label className="link-fill flex min-h-11 cursor-pointer items-center gap-3 text-base lg:min-h-9">
          <input
            type="checkbox"
            checked={Boolean(filters.inverter)}
            onChange={(e) => set({ inverter: e.target.checked ? true : undefined })}
            className="size-5 shrink-0 accent-frost"
          />
          {t('inverter')}
        </label>
        <label className="link-fill flex min-h-11 cursor-pointer items-center gap-3 text-base lg:min-h-9">
          <input
            type="checkbox"
            checked={Boolean(filters.wifi)}
            onChange={(e) => set({ wifi: e.target.checked ? true : undefined })}
            className="size-5 shrink-0 accent-frost"
          />
          {t('wifi')}
        </label>
        {facets.refrigerants.length > 1
          ? facets.refrigerants.map((r) => (
              <label
                key={r.value}
                className="link-fill flex min-h-11 cursor-pointer items-center gap-3 text-base lg:min-h-9"
              >
                <input
                  type="radio"
                  name="refrigerant"
                  checked={filters.refrigerant === r.value}
                  onChange={() => set({ refrigerant: r.value })}
                  onClick={() => filters.refrigerant === r.value && set({ refrigerant: undefined })}
                  className="size-5 shrink-0 accent-frost"
                />
                <span className="data">{r.value}</span>
              </label>
            ))
          : null}
      </fieldset>
    </form>
  );
}

function PriceInput({
  label,
  placeholder,
  value,
  min,
  max,
  onCommit,
}: {
  label: string;
  placeholder: string;
  value: number | '';
  min: number;
  max: number;
  onCommit: (value: number | undefined) => void;
}) {
  const [local, setLocal] = React.useState(String(value));
  React.useEffect(() => setLocal(String(value)), [value]);
  const commit = () => {
    const n = local === '' ? undefined : Number(local);
    if (n !== undefined && (Number.isNaN(n) || n < 0)) return;
    onCommit(n);
  };
  return (
    <label className="flex flex-1 flex-col gap-1 text-sm text-steel">
      {label}
      <input
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        placeholder={placeholder}
        value={local}
        onChange={(e) => setLocal(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => e.key === 'Enter' && commit()}
        className={cn(
          'data h-10 w-full rounded border border-border-strong bg-paper px-2 text-base text-ink',
          fieldFocusClassName,
        )}
      />
    </label>
  );
}
