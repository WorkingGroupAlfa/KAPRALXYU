'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useFormatter, useTranslations } from 'next-intl';
import { type z } from 'zod';
import { INSULATION_LEVELS, ROOM_TYPES, sizingInputSchema } from '@karpan/shared';
import { cn } from '@/lib/cn';
import { runSizing, type SizingActionResult } from '@/lib/actions/sizing';
import type { ProductCardDto } from '@/lib/catalog/products';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { MediaImage } from '@/components/catalog/media-image';
import { StockStatus } from '@/components/catalog/stock-status';

/**
 * Hero calculator: three fields → kW → three matching products. This is the one orchestrated
 * motion on the site (result number fades/scales in; reduced-motion users get opacity only).
 * The last result is kept in localStorage and restored on return, keyed by an anonymous id.
 */

const STORAGE_KEY = 'karpan.sizing.last';
const ANON_KEY = 'karpan.anon';

const formSchema = sizingInputSchema.pick({ areaM2: true, roomType: true, insulation: true });
type FormValues = z.input<typeof formSchema>;

function anonId(): string {
  try {
    const existing = localStorage.getItem(ANON_KEY);
    if (existing) return existing;
    const fresh = crypto.randomUUID().replace(/-/g, '');
    localStorage.setItem(ANON_KEY, fresh);
    return fresh;
  } catch {
    return `anon${Math.random().toString(36).slice(2, 12)}`;
  }
}

interface StoredResult {
  input: FormValues;
  data: SizingActionResult;
  savedAt: number;
}

/** @param catalogHref localized href of the wall-mounted category listing (filters are appended). */
export function SizingCalculator({ catalogHref }: { catalogHref: string }) {
  const t = useTranslations('home.calculator');
  const tc = useTranslations('common');
  const format = useFormatter();
  const [result, setResult] = React.useState<StoredResult | null>(null);
  const [pending, startTransition] = React.useTransition();
  const [serverError, setServerError] = React.useState<string | null>(null);
  const resultRef = React.useRef<HTMLDivElement>(null);
  const areaId = React.useId();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    mode: 'onBlur',
    defaultValues: { areaM2: '' as unknown as number, roomType: 'living', insulation: 'insulated' },
  });

  React.useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as StoredResult;
      if (Date.now() - parsed.savedAt < 1000 * 60 * 60 * 24 * 30) {
        setResult(parsed);
        form.reset(parsed.input);
      }
    } catch {
      // ignore corrupt storage
    }
  }, [form]);

  const onSubmit = form.handleSubmit((values) => {
    setServerError(null);
    startTransition(async () => {
      const response = await runSizing({ ...values, anonId: anonId() });
      if (!response.ok) {
        setServerError(t('error'));
        return;
      }
      const stored: StoredResult = { input: values, data: response.data, savedAt: Date.now() };
      setResult(stored);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
      } catch {
        // storage unavailable — result still shown
      }
      resultRef.current?.focus({ preventScroll: true });
    });
  });

  const roomOptions = ROOM_TYPES.map((v) => ({ value: v, label: t(`roomTypes.${v}`) }));
  const insulationOptions = INSULATION_LEVELS.map((v) => ({
    value: v,
    label: t(`insulationLevels.${v}`),
  }));
  const errors = form.formState.errors;

  return (
    <div className="grid gap-8 rounded border border-border bg-paper p-6 md:grid-cols-12 md:p-8">
      <form
        onSubmit={onSubmit}
        className="flex flex-col gap-5 md:col-span-5"
        noValidate
        aria-describedby={`${areaId}-help`}
      >
        <Field
          label={t('area')}
          required
          error={errors.areaM2 ? t('areaError') : undefined}
          id={areaId}
        >
          <Input
            type="number"
            inputMode="numeric"
            min={5}
            max={200}
            step={1}
            suffix="m²"
            placeholder="28"
            autoComplete="off"
            className="h-14 text-xl"
            {...form.register('areaM2')}
          />
        </Field>
        <Field label={t('roomType')} required>
          <Select options={roomOptions} {...form.register('roomType')} />
        </Field>
        <Field label={t('insulation')} required>
          <Select options={insulationOptions} {...form.register('insulation')} />
        </Field>
        <Button type="submit" size="lg" loading={pending} className="mt-2">
          {t('submit')}
        </Button>
        {serverError ? (
          <p role="alert" className="text-sm text-error">
            {serverError}
          </p>
        ) : null}
      </form>

      <div
        ref={resultRef}
        tabIndex={-1}
        className="flex flex-col gap-5 md:col-span-7 md:border-l md:border-border md:pl-8 focus:outline-none"
        aria-live="polite"
        aria-atomic="true"
      >
        {result ? (
          <>
            <div
              key={result.data.calculationId}
              className="motion-safe:animate-[dialog-in_320ms_ease-out]"
            >
              <p
                className="font-display text-[3.5rem] font-semibold leading-none tabular-nums text-ink md:text-[4.5rem]"
                style={{ fontStretch: '90%' }}
              >
                {format.number(result.data.result.coolingKw, 'kw')}{' '}
                <span className="text-3xl text-steel">kW</span>
              </p>
              <p className="mt-2 text-lg text-steel">{t('resultLabel')}</p>
              <p className="mt-3 text-sm text-steel">
                {t('resultFor', {
                  area: Number(result.input.areaM2),
                  roomType: t(`roomTypes.${result.input.roomType}`).toLowerCase(),
                  insulation: t(`insulationLevels.${result.input.insulation}`).toLowerCase(),
                })}
              </p>
            </div>
            {result.data.products.length ? (
              <ul className="flex flex-col divide-y divide-border border-y border-border">
                {result.data.products.map((p) => (
                  <li key={p.id}>
                    <ResultRow product={p} withVat={tc('withVat')} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-steel">{t('noMatch')}</p>
            )}
            <a
              href={`${catalogHref}?kw=${result.data.result.matchMinKw}-${result.data.result.matchMaxKw}`}
              className="self-start font-semibold"
            >
              {t('showAll', { count: result.data.total })}
            </a>
          </>
        ) : (
          <div className="flex h-full flex-col justify-center gap-3 text-steel">
            <p
              className="font-display text-[3.5rem] font-semibold leading-none text-steel md:text-[4.5rem]"
              aria-hidden="true"
            >
              — kW
            </p>
            <p id={`${areaId}-help`}>{t('empty')}</p>
          </div>
        )}
      </div>
    </div>
  );
}

function ResultRow({ product, withVat }: { product: ProductCardDto; withVat: string }) {
  const format = useFormatter();
  return (
    <a
      href={product.href}
      className={cn(
        // wraps the price under the name on very narrow screens instead of widening the card
        'flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1 py-3 no-underline hover:bg-surface',
      )}
    >
      <div className="w-16 shrink-0 sm:w-20">
        <MediaImage
          image={product.image}
          sizes="(min-width: 640px) 80px, 64px"
          className="rounded"
        />
      </div>
      <div className="min-w-0 flex-1 basis-32">
        {/* Two wrapped lines instead of `truncate`: a nowrap name makes the row's min-content as
            wide as the whole product name, which widened the calculator card on 320 px screens. */}
        <p className="line-clamp-2 font-semibold">{product.name}</p>
        <p className="data text-sm text-steel">
          {product.coolingKw ? `${format.number(product.coolingKw, 'kw')} kW` : null}
          {product.areaMinM2 && product.areaMaxM2
            ? ` · ${product.areaMinM2}–${product.areaMaxM2} m²`
            : null}
        </p>
        <StockStatus stock={product.stock} size="sm" className="mt-1" />
      </div>
      <p className="ml-auto shrink-0 text-right">
        <span className="font-display text-lg font-semibold tabular-nums">
          {format.number(product.priceCents / 100, 'currency')}
        </span>
        <span className="block text-xs text-steel">{withVat}</span>
      </p>
    </a>
  );
}
