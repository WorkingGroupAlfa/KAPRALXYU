'use client';

import * as React from 'react';
import { useFieldArray, useForm, type FieldPath, type UseFormReturn } from 'react-hook-form';
import type { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertTriangle, CheckCircle2, Plus, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import type { ProductStatus } from '@karpan/db';
import { productFormSchema, type ProductFormValues } from '@/lib/admin/schemas/product';

type ProductFormOutput = z.output<typeof productFormSchema>;
type ProductForm = UseFormReturn<ProductFormValues, unknown, ProductFormOutput>;
import {
  checkPublishable,
  deleteProduct,
  saveProduct,
  setProductStatus,
  type PublishCheck,
} from '@/lib/admin/actions/products';
import type { ProductEditorData } from '@/lib/admin/queries/product-detail';
import { cn } from '@/lib/cn';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Tab, TabList, TabPanel, Tabs } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { DocumentsTab } from './documents-tab';
import { MediaTab } from './media-tab';

interface Props {
  product: ProductEditorData | null;
  initialValues: ProductFormValues;
  categories: Array<{ id: string; name: string; depth: number }>;
  brands: Array<{ id: string; name: string }>;
  products: Array<{ id: string; label: string }>;
  canPrice: boolean;
}

const LOCALES = [
  { key: 'sk', label: 'SK — словацкий' },
  { key: 'en', label: 'EN — английский' },
  { key: 'de', label: 'DE — немецкий' },
  { key: 'uk', label: 'UK — украинский' },
] as const;
const ENERGY = ['', 'APPP', 'APP', 'AP', 'A', 'B', 'C', 'D', 'E', 'F', 'G'].map((v) => ({
  value: v,
  label: v === '' ? '—' : ({ APPP: 'A+++', APP: 'A++', AP: 'A+' }[v] ?? v),
}));
const GROUPS = [
  { value: 'general', label: 'Основные данные' },
  { value: 'power', label: 'Мощность' },
  { value: 'efficiency', label: 'Потребление и эффективность' },
  { value: 'noise', label: 'Шум' },
  { value: 'refrigerant', label: 'Хладагент' },
  { value: 'dimensions', label: 'Размеры и вес' },
  { value: 'features', label: 'Функции' },
];

const slugify = (s: string) =>
  s
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/**
 * Product editor. Tabs: Základné / Ceny a sklad / Preklady (3 columns) / Parametre / Médiá / Dokumenty / SEO / Súvisiace.
 * Draft autosave to sessionStorage (restored on return); publish is blocked by the server-side
 * checklist (energy label etc.) and warnings are shown without blocking.
 */
export function ProductEditor({
  product,
  initialValues,
  categories,
  brands,
  products,
  canPrice,
}: Props) {
  const router = useRouter();
  const draftKey = `karpan.admin.product-draft:${product?.id ?? 'new'}`;
  const form: ProductForm = useForm<ProductFormValues, unknown, ProductFormOutput>({
    resolver: zodResolver(productFormSchema),
    defaultValues: initialValues,
    mode: 'onBlur',
  });
  const { register, control, watch, setValue, getValues, formState, handleSubmit } = form;
  const variants = useFieldArray({ control, name: 'variants' });
  const attributes = useFieldArray({ control, name: 'attributes' });
  const relations = useFieldArray({ control, name: 'relations' });
  const [pending, startTransition] = React.useTransition();
  const [check, setCheck] = React.useState<PublishCheck | null>(null);
  const [draftAvailable, setDraftAvailable] = React.useState<string | null>(null);
  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const [confirmSku, setConfirmSku] = React.useState('');
  const [status, setStatus] = React.useState<ProductStatus>(product?.status ?? 'DRAFT');
  const type = watch('type');

  // Draft autosave (debounced) + restore offer.
  React.useEffect(() => {
    try {
      const raw = sessionStorage.getItem(draftKey);
      if (raw) {
        const parsed = JSON.parse(raw) as { savedAt: string; values: ProductFormValues };
        if (JSON.stringify(parsed.values) !== JSON.stringify(initialValues))
          setDraftAvailable(parsed.savedAt);
      }
    } catch {
      /* ignore */
    }
  }, [draftKey, initialValues]);
  React.useEffect(() => {
    const sub = watch((values) => {
      try {
        sessionStorage.setItem(
          draftKey,
          JSON.stringify({ savedAt: new Date().toISOString(), values }),
        );
      } catch {
        /* storage full or unavailable */
      }
    });
    return () => sub.unsubscribe();
  }, [watch, draftKey]);
  React.useEffect(() => {
    if (product) void checkPublishable(product.id).then(setCheck);
  }, [product]);

  const restoreDraft = () => {
    try {
      const raw = sessionStorage.getItem(draftKey);
      if (raw) form.reset((JSON.parse(raw) as { values: ProductFormValues }).values);
    } catch {
      /* ignore */
    }
    setDraftAvailable(null);
  };

  const onSubmit = handleSubmit(
    (values) => {
      startTransition(async () => {
        const result = await saveProduct(product?.id ?? null, values);
        if (!result.ok) {
          toast(result.message ?? 'Не удалось сохранить.');
          return;
        }
        sessionStorage.removeItem(draftKey);
        toast('Сохранено');
        if (!product) router.push(`/admin/produkty/${result.data.id}`);
        else {
          const c = await checkPublishable(product.id);
          setCheck(c);
          router.refresh();
        }
      });
    },
    (errors) => {
      const first = Object.keys(errors)[0];
      toast(`Проверьте форму: ${first ?? 'ошибка'}`);
    },
  );

  const changeStatus = (next: ProductStatus) => {
    if (!product) return;
    startTransition(async () => {
      const r = await setProductStatus(product.id, next);
      if (!r.ok) {
        toast(r.message ?? 'Не удалось изменить статус.');
        return;
      }
      setStatus(next);
      toast(
        next === 'ACTIVE'
          ? 'Опубликован'
          : next === 'ARCHIVED'
            ? 'В архиве'
            : 'Возвращён в черновики',
      );
      router.refresh();
    });
  };

  const err = (path: FieldPath<ProductFormValues>): string | undefined => {
    const node = path
      .split('.')
      .reduce<unknown>(
        (acc, k) =>
          acc && typeof acc === 'object' ? (acc as Record<string, unknown>)[k] : undefined,
        formState.errors,
      ) as { message?: string } | undefined;
    return node?.message ? 'Проверьте значение.' : undefined;
  };
  const numberField = (
    name: FieldPath<ProductFormValues>,
    label: string,
    unit?: string,
    step = 'any',
  ) => (
    <Field label={label} error={err(name)}>
      <Input
        type="number"
        step={step}
        suffix={unit}
        data
        {...register(name, { setValueAs: (v) => (v === '' || v === null ? null : Number(v)) })}
      />
    </Field>
  );

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6" noValidate>
      {/* Header actions */}
      <div className="flex flex-wrap items-center gap-3 rounded border border-border bg-paper p-3">
        <Badge
          variant={status === 'ACTIVE' ? 'success' : status === 'ARCHIVED' ? 'error' : 'neutral'}
        >
          {status === 'ACTIVE' ? 'Активен' : status === 'ARCHIVED' ? 'Архив' : 'Черновик'}
        </Badge>
        {product ? (
          <span className="text-xs text-steel">
            Изменено {new Date(product.updatedAt).toLocaleString('sk-SK')}
          </span>
        ) : null}
        <span className="ml-auto flex flex-wrap gap-2">
          {product && status !== 'ACTIVE' ? (
            <Button
              type="button"
              variant="ember"
              size="sm"
              onClick={() => changeStatus('ACTIVE')}
              disabled={pending || (check ? !check.ok : false)}
            >
              Опубликовать
            </Button>
          ) : null}
          {product && status === 'ACTIVE' ? (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => changeStatus('DRAFT')}
              disabled={pending}
            >
              Снять с продажи
            </Button>
          ) : null}
          {product && status !== 'ARCHIVED' ? (
            <Button type="button" variant="ghost" size="sm" onClick={() => setDeleteOpen(true)}>
              Удалить
            </Button>
          ) : null}
          <Button type="submit" size="sm" loading={pending}>
            Сохранить
          </Button>
        </span>
      </div>
      {draftAvailable ? (
        <div className="flex flex-wrap items-center gap-3 rounded border border-warning/40 bg-warning-tint px-4 py-2 text-sm">
          <AlertTriangle className="size-4 text-warning" aria-hidden="true" strokeWidth={1.5} />
          Есть несохранённый черновик от {new Date(draftAvailable).toLocaleString('sk-SK')}.
          <Button type="button" size="sm" variant="secondary" onClick={restoreDraft}>
            Восстановить черновик
          </Button>
          <button
            type="button"
            className="text-sm underline"
            onClick={() => {
              sessionStorage.removeItem(draftKey);
              setDraftAvailable(null);
            }}
          >
            Отбросить
          </button>
        </div>
      ) : null}
      {check ? (
        <div
          className={cn(
            'rounded border p-3 text-sm',
            check.ok ? 'border-success/40 bg-success-tint' : 'border-error/40 bg-error-tint',
          )}
          role="status"
        >
          <p className="flex items-center gap-2 font-semibold">
            {check.ok ? (
              <CheckCircle2 className="size-4 text-success" aria-hidden="true" strokeWidth={1.5} />
            ) : (
              <AlertTriangle className="size-4 text-error" aria-hidden="true" strokeWidth={1.5} />
            )}
            {check.ok ? 'Товар отвечает условиям публикации.' : 'Перед публикацией заполните:'}
          </p>
          {check.blockers.length ? (
            <ul className="mt-1 list-disc pl-6 text-error">
              {check.blockers.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          ) : null}
          {check.warnings.length ? (
            <ul className="mt-1 list-disc pl-6 text-steel">
              {check.warnings.map((w) => (
                <li key={w}>Upozornenie: {w}</li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}

      <Tabs defaultValue="basic">
        <TabList>
          <Tab value="basic">Основное</Tab>
          <Tab value="pricing">Цены и склад</Tab>
          <Tab value="translations">Переводы</Tab>
          <Tab value="attributes">Параметры</Tab>
          <Tab value="media">Медиа</Tab>
          <Tab value="documents">Документы</Tab>
          <Tab value="seo">SEO</Tab>
          <Tab value="relations">Связанные</Tab>
        </TabList>

        {/* ---------------- Basics ---------------- */}
        <TabPanel value="basic" forceMount>
          <div className="grid gap-4 md:grid-cols-3">
            <Field label="SKU" required error={err('sku')}>
              <Input data {...register('sku')} />
            </Field>
            <Field label="Тип" required>
              <Select
                options={[
                  { value: 'PHYSICAL', label: 'Товар' },
                  { value: 'SERVICE', label: 'Услуга' },
                  { value: 'BUNDLE', label: 'Комплект' },
                ]}
                {...register('type')}
              />
            </Field>
            <Field label="Категория" required error={err('categoryId')}>
              <Select
                placeholder="Выберите категорию"
                options={categories.map((c) => ({
                  value: c.id,
                  label: `${'— '.repeat(c.depth)}${c.name}`,
                }))}
                {...register('categoryId')}
              />
            </Field>
            <Field label="Бренд">
              <Select
                options={[
                  { value: '', label: '— без бренда —' },
                  ...brands.map((b) => ({ value: b.id, label: b.name })),
                ]}
                {...register('brandId', { setValueAs: (v) => (v === '' ? null : v) })}
              />
            </Field>
            <Field label="Способ доставки">
              <Select
                options={[
                  { value: 'PARCEL', label: 'Посылка' },
                  { value: 'PALLET', label: 'Палета' },
                  { value: 'PICKUP', label: 'Самовывоз' },
                  { value: 'SERVICE_VISIT', label: 'Выезд техника' },
                ]}
                {...register('fulfillmentKind')}
              />
            </Field>
            <Field label="Складская политика">
              <Select
                options={[
                  { value: 'TRACKED', label: 'Складской учёт' },
                  { value: 'BACKORDER', label: 'Под заказ' },
                  { value: 'ON_DEMAND', label: 'По запросу' },
                ]}
                {...register('stockPolicy')}
              />
            </Field>
            {numberField('warrantyMonths', 'Гарантия', 'мес.', '1')}
            {numberField('weightGrams', 'Вес упаковки', 'g', '1')}
            <div className="grid grid-cols-3 gap-2">
              {numberField('lengthMm', 'Длина', 'mm', '1')}
              {numberField('widthMm', 'Ширина', 'mm', '1')}
              {numberField('heightMm', 'Высота', 'mm', '1')}
            </div>
            <label className="flex min-h-12 items-center gap-2 text-sm">
              <input
                type="checkbox"
                className="size-5 shrink-0 accent-frost"
                {...register('requiresCertifiedInstall')}
              />
              Заправлено хладагентом — требуется сертифицированный монтаж (F-газы)
            </label>
            <label className="flex min-h-12 items-center gap-2 text-sm">
              <input
                type="checkbox"
                className="size-5 shrink-0 accent-frost"
                {...register('isFeatured')}
              />
              Выделить на главной странице
            </label>
          </div>
          {type === 'PHYSICAL' ? (
            <>
              <h3 className="mt-8 text-lg">Технические данные (фильтры и карточка товара)</h3>
              <div className="mt-3 grid gap-4 md:grid-cols-4">
                {numberField('coolingCapacityKw', 'Мощность охлаждения', 'kW', '0.01')}
                {numberField('heatingCapacityKw', 'Мощность обогрева', 'kW', '0.01')}
                {numberField('recommendedAreaMinM2', 'Площадь от', 'm²', '1')}
                {numberField('recommendedAreaMaxM2', 'Площадь до', 'm²', '1')}
                <Field label="Класс — охлаждение">
                  <Select options={ENERGY} {...register('energyClassCooling')} />
                </Field>
                <Field label="Класс — обогрев">
                  <Select options={ENERGY} {...register('energyClassHeating')} />
                </Field>
                <Field label="Шкала от (лучший)">
                  <Select options={ENERGY} {...register('energyScaleTop')} />
                </Field>
                <Field label="Шкала до (худший)">
                  <Select options={ENERGY} {...register('energyScaleBottom')} />
                </Field>
                {numberField('seer', 'SEER', undefined, '0.01')}
                {numberField('scop', 'SCOP', undefined, '0.01')}
                {numberField('noiseIndoorDb', 'Шум внутри', 'dB', '1')}
                {numberField('noiseOutdoorDb', 'Шум снаружи', 'dB', '1')}
                <Field label="Хладагент">
                  <Input data placeholder="R32" {...register('refrigerantType')} />
                </Field>
                {numberField('refrigerantChargeKg', 'Заправка', 'kg', '0.001')}
                {numberField('refrigerantGwp', 'GWP', undefined, '1')}
                <div className="grid grid-cols-2 gap-2">
                  {numberField('operatingTempMinC', 'Температура от', '°C', '1')}
                  {numberField('operatingTempMaxC', 'Температура до', '°C', '1')}
                </div>
                <Field label="Инвертор">
                  <Select
                    options={[
                      { value: '', label: '—' },
                      { value: 'true', label: 'Да' },
                      { value: 'false', label: 'Нет' },
                    ]}
                    defaultValue={
                      initialValues.isInverter === null ? '' : String(initialValues.isInverter)
                    }
                    onChange={(e) =>
                      setValue(
                        'isInverter',
                        e.target.value === '' ? null : e.target.value === 'true',
                      )
                    }
                  />
                </Field>
                <Field label="Wifi">
                  <Select
                    options={[
                      { value: '', label: '—' },
                      { value: 'true', label: 'Да' },
                      { value: 'false', label: 'Нет' },
                    ]}
                    defaultValue={
                      initialValues.hasWifi === null ? '' : String(initialValues.hasWifi)
                    }
                    onChange={(e) =>
                      setValue('hasWifi', e.target.value === '' ? null : e.target.value === 'true')
                    }
                  />
                </Field>
              </div>
            </>
          ) : null}
        </TabPanel>

        {/* ---------------- Prices and stock ---------------- */}
        <TabPanel value="pricing" forceMount>
          <p className="mb-3 text-sm text-steel">
            Цены указаны с НДС в EUR. Количество на складе меняется на экране «Склад» или прямо в таблице товаров (ради истории движений).
          </p>
          <div className="flex flex-col gap-4">
            {variants.fields.map((field, i) => (
              <fieldset key={field.id} className="rounded border border-border p-4">
                <legend className="px-1 text-sm font-semibold">Variant {i + 1}</legend>
                <div className="grid gap-3 md:grid-cols-4">
                  <Field label="SKU варианта" required error={err(`variants.${i}.sku`)}>
                    <Input data {...register(`variants.${i}.sku`)} />
                  </Field>
                  <Field label="Цена с НДС" required>
                    <Input
                      type="number"
                      step="0.01"
                      suffix="€"
                      data
                      disabled={!canPrice}
                      defaultValue={(getValues(`variants.${i}.priceCents`) / 100).toFixed(2)}
                      onChange={(e) =>
                        setValue(
                          `variants.${i}.priceCents`,
                          Math.round(Number(e.target.value.replace(',', '.')) * 100) || 0,
                        )
                      }
                    />
                  </Field>
                  <Field label="Старая цена (зачёркнутая)">
                    <Input
                      type="number"
                      step="0.01"
                      suffix="€"
                      data
                      disabled={!canPrice}
                      defaultValue={
                        getValues(`variants.${i}.compareAtPriceCents`)
                          ? (
                              (getValues(`variants.${i}.compareAtPriceCents`) as number) / 100
                            ).toFixed(2)
                          : ''
                      }
                      onChange={(e) =>
                        setValue(
                          `variants.${i}.compareAtPriceCents`,
                          e.target.value === ''
                            ? null
                            : Math.round(Number(e.target.value.replace(',', '.')) * 100),
                        )
                      }
                    />
                  </Field>
                  <Field label="Закупочная цена">
                    <Input
                      type="number"
                      step="0.01"
                      suffix="€"
                      data
                      disabled={!canPrice}
                      defaultValue={
                        getValues(`variants.${i}.costCents`)
                          ? ((getValues(`variants.${i}.costCents`) as number) / 100).toFixed(2)
                          : ''
                      }
                      onChange={(e) =>
                        setValue(
                          `variants.${i}.costCents`,
                          e.target.value === ''
                            ? null
                            : Math.round(Number(e.target.value.replace(',', '.')) * 100),
                        )
                      }
                    />
                  </Field>
                  <Field label="Ставка НДС (б. п.)">
                    <Input
                      type="number"
                      step="1"
                      data
                      {...register(`variants.${i}.vatRateBp`, { valueAsNumber: true })}
                    />
                  </Field>
                  <Field label="Утилизационный сбор">
                    <Input
                      type="number"
                      step="0.01"
                      suffix="€"
                      data
                      defaultValue={
                        getValues(`variants.${i}.recyclingFeeCents`)
                          ? (
                              (getValues(`variants.${i}.recyclingFeeCents`) as number) / 100
                            ).toFixed(2)
                          : ''
                      }
                      onChange={(e) =>
                        setValue(
                          `variants.${i}.recyclingFeeCents`,
                          e.target.value === ''
                            ? null
                            : Math.round(Number(e.target.value.replace(',', '.')) * 100),
                        )
                      }
                    />
                  </Field>
                  <Field label="EAN / штрихкод">
                    <Input data {...register(`variants.${i}.barcode`)} />
                  </Field>
                  <Field label="Точка дозаказа">
                    <Input
                      type="number"
                      step="1"
                      data
                      {...register(`variants.${i}.reorderPoint`, { valueAsNumber: true })}
                    />
                  </Field>
                  <Field label="Срок поставки (дней)">
                    <Input
                      type="number"
                      step="1"
                      data
                      {...register(`variants.${i}.leadTimeDays`, { valueAsNumber: true })}
                    />
                  </Field>
                  <label className="flex min-h-12 items-center gap-2 text-sm">
                    <input
                      type="radio"
                      name="defaultVariant"
                      checked={watch(`variants.${i}.isDefault`)}
                      onChange={() =>
                        variants.fields.forEach((_, j) =>
                          setValue(`variants.${j}.isDefault`, j === i),
                        )
                      }
                      className="size-5 shrink-0 accent-frost"
                    />
                    Вариант по умолчанию
                  </label>
                  <div className="md:col-span-4">
                    <p className="mb-1 text-xs text-steel">
                      Опции варианта (напр. color → Perlovo biela / Pearl white / Perlweiß / Перлово-білий)
                    </p>
                    <VariantOptions index={i} form={form} />
                  </div>
                </div>
                {variants.fields.length > 1 ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="mt-2"
                    onClick={() => variants.remove(i)}
                  >
                    <Trash2 className="size-4" aria-hidden="true" strokeWidth={1.5} /> Удалить вариант
                  </Button>
                ) : null}
              </fieldset>
            ))}
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="self-start"
              onClick={() =>
                variants.append({
                  sku: `${getValues('sku')}-${variants.fields.length + 1}`,
                  priceCents: getValues('variants.0.priceCents') ?? 0,
                  compareAtPriceCents: null,
                  costCents: null,
                  vatRateBp: 2300,
                  recyclingFeeCents: null,
                  barcode: '',
                  isDefault: false,
                  reorderPoint: 0,
                  leadTimeDays: 2,
                  options: [],
                })
              }
            >
              <Plus className="size-4" aria-hidden="true" strokeWidth={2} /> Добавить вариант
            </Button>
          </div>
        </TabPanel>

        {/* ---------------- Translations ---------------- */}
        <TabPanel value="translations" forceMount>
          <div className="grid gap-4 xl:grid-cols-3">
            {LOCALES.map((l) => (
              <fieldset key={l.key} className="rounded border border-border p-4">
                <legend className="px-1 text-sm font-semibold">{l.label}</legend>
                <div className="flex flex-col gap-3">
                  <Field
                    label="Название"
                    required={l.key === 'sk'}
                    error={err(`translations.${l.key}.name`)}
                  >
                    <Input
                      {...register(`translations.${l.key}.name`, {
                        onBlur: (e) => {
                          if (!getValues(`translations.${l.key}.slug`))
                            setValue(`translations.${l.key}.slug`, slugify(e.target.value));
                        },
                      })}
                    />
                  </Field>
                  <Field
                    label="Slug (URL)"
                    required={l.key === 'sk'}
                    error={err(`translations.${l.key}.slug`)}
                  >
                    <Input data {...register(`translations.${l.key}.slug`)} />
                  </Field>
                  <Field label="Краткое описание">
                    <Textarea rows={3} {...register(`translations.${l.key}.shortDescription`)} />
                  </Field>
                  <Field label="Описание (HTML)">
                    <Textarea
                      rows={10}
                      className="data text-sm"
                      {...register(`translations.${l.key}.descriptionHtml`)}
                    />
                  </Field>
                  <Field label="Преимущества (по одному в строке)">
                    <Textarea
                      rows={4}
                      defaultValue={initialValues.translations[l.key].uspBullets.join('\n')}
                      onChange={(e) =>
                        setValue(
                          `translations.${l.key}.uspBullets`,
                          e.target.value
                            .split('\n')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        )
                      }
                    />
                  </Field>
                </div>
              </fieldset>
            ))}
          </div>
        </TabPanel>

        {/* ---------------- Attributes ---------------- */}
        <TabPanel value="attributes" forceMount>
          <p className="mb-3 text-sm text-steel">
            Таблица технических параметров в карточке товара. Ключ атрибута (напр. cooling_capacity) переводится в интерфейсе, значения вводятся для каждого языка.
          </p>
          <div
            tabIndex={0}
            className="overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-frost"
          >
            <table className="w-full text-sm">
              <thead className="text-left text-xs uppercase text-steel">
                <tr>
                  <th className="px-2 py-1">Группа</th>
                  <th className="px-2 py-1">Ключ</th>
                  <th className="px-2 py-1">Единица</th>
                  <th className="px-2 py-1">SK</th>
                  <th className="px-2 py-1">EN</th>
                  <th className="px-2 py-1">DE</th>
                  <th className="px-2 py-1">UK</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {attributes.fields.map((f, i) => (
                  <tr key={f.id} className="border-t border-border">
                    <td className="px-2 py-1">
                      <select
                        className="h-9 w-full rounded border border-border-strong bg-paper px-1 min-w-0 max-w-full"
                        {...register(`attributes.${i}.groupKey`)}
                      >
                        {GROUPS.map((g) => (
                          <option key={g.value} value={g.value}>
                            {g.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-2 py-1">
                      <input
                        className="data h-9 w-full rounded border border-border-strong px-2 min-w-0 max-w-full"
                        {...register(`attributes.${i}.attrKey`)}
                      />
                    </td>
                    <td className="px-2 py-1">
                      <input
                        className="data h-9 w-20 rounded border border-border-strong px-2 min-w-0 max-w-full"
                        {...register(`attributes.${i}.unit`)}
                      />
                    </td>
                    <td className="px-2 py-1">
                      <input
                        className="h-9 w-full rounded border border-border-strong px-2 min-w-0 max-w-full"
                        {...register(`attributes.${i}.valueSk`)}
                      />
                    </td>
                    <td className="px-2 py-1">
                      <input
                        className="h-9 w-full rounded border border-border-strong px-2 min-w-0 max-w-full"
                        {...register(`attributes.${i}.valueEn`)}
                      />
                    </td>
                    <td className="px-2 py-1">
                      <input
                        className="h-9 w-full rounded border border-border-strong px-2 min-w-0 max-w-full"
                        {...register(`attributes.${i}.valueDe`)}
                      />
                    </td>
                    <td className="px-2 py-1">
                      <input
                        className="h-9 w-full rounded border border-border-strong px-2 min-w-0 max-w-full"
                        {...register(`attributes.${i}.valueUk`)}
                      />
                    </td>
                    <td className="px-2 py-1">
                      <button
                        type="button"
                        aria-label="Удалить строку"
                        onClick={() => attributes.remove(i)}
                        className="rounded p-2 text-steel hover:bg-surface hover:text-error"
                      >
                        <Trash2 className="size-4" aria-hidden="true" strokeWidth={1.5} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="mt-3"
            onClick={() =>
              attributes.append({
                groupKey: 'general',
                attrKey: '',
                unit: '',
                valueSk: '',
                valueEn: '',
                valueDe: '',
                valueUk: '',
              })
            }
          >
            <Plus className="size-4" aria-hidden="true" strokeWidth={2} /> Добавить параметр
          </Button>
        </TabPanel>

        {/* ---------------- Media ---------------- */}
        <TabPanel value="media" forceMount>
          {product ? (
            <MediaTab productId={product.id} media={product.media} />
          ) : (
            <p className="text-sm text-steel">
              Сначала сохраните товар — после этого можно загружать фотографии.
            </p>
          )}
        </TabPanel>

        {/* ---------------- Dokumenty ---------------- */}
        <TabPanel value="documents" forceMount>
          {product ? (
            <DocumentsTab productId={product.id} documents={product.documents} />
          ) : (
            <p className="text-sm text-steel">
              Сначала сохраните товар — после этого можно загрузить энергетическую этикетку и документы.
            </p>
          )}
        </TabPanel>

        {/* ---------------- SEO ---------------- */}
        <TabPanel value="seo" forceMount>
          <div className="grid gap-4 xl:grid-cols-3">
            {LOCALES.map((l) => (
              <fieldset key={l.key} className="rounded border border-border p-4">
                <legend className="px-1 text-sm font-semibold">{l.label}</legend>
                <div className="flex flex-col gap-3">
                  <Field label="Meta title" hint="Рекомендуем до 60 знаков.">
                    <Input {...register(`translations.${l.key}.metaTitle`)} />
                  </Field>
                  <Field label="Meta description" hint="Рекомендуем 120–160 знаков.">
                    <Textarea rows={3} {...register(`translations.${l.key}.metaDescription`)} />
                  </Field>
                </div>
              </fieldset>
            ))}
          </div>
        </TabPanel>

        {/* ---------------- Related ---------------- */}
        <TabPanel value="relations" forceMount>
          <div className="flex flex-col gap-2">
            {relations.fields.map((f, i) => (
              <div
                key={f.id}
                className="grid gap-2 md:grid-cols-[minmax(0,1fr)_220px_auto] [&>*]:min-w-0"
              >
                <select
                  className="h-10 rounded border border-border-strong bg-paper px-2 text-sm min-w-0 max-w-full"
                  {...register(`relations.${i}.relatedProductId`)}
                >
                  {products
                    .filter((p) => p.id !== product?.id)
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.label}
                      </option>
                    ))}
                </select>
                <select
                  className="h-10 rounded border border-border-strong bg-paper px-2 text-sm min-w-0 max-w-full"
                  {...register(`relations.${i}.kind`)}
                >
                  <option value="ACCESSORY">Аксессуары</option>
                  <option value="REQUIRED_SERVICE">Обязательная услуга (монтаж)</option>
                  <option value="UPSELL">Апсейл</option>
                  <option value="ALTERNATIVE">Альтернатива</option>
                </select>
                <button
                  type="button"
                  aria-label="Удалить связь"
                  onClick={() => relations.remove(i)}
                  className="rounded p-2 text-steel hover:bg-surface hover:text-error"
                >
                  <Trash2 className="size-4" aria-hidden="true" strokeWidth={1.5} />
                </button>
              </div>
            ))}
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="self-start"
              onClick={() =>
                relations.append({
                  relatedProductId: products.find((p) => p.id !== product?.id)?.id ?? '',
                  kind: 'ACCESSORY',
                })
              }
            >
              <Plus className="size-4" aria-hidden="true" strokeWidth={2} /> Добавить связь
            </Button>
          </div>
        </TabPanel>
      </Tabs>

      <Dialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Удалить товар"
        description="Необратимое действие. Товары, которые уже заказывали или публиковали, отправляются в архив вместо удаления."
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteOpen(false)}>
              Отмена
            </Button>
            <Button
              variant="danger"
              disabled={confirmSku !== product?.values.sku}
              onClick={() =>
                startTransition(async () => {
                  if (!product) return;
                  const r = await deleteProduct(product.id, confirmSku);
                  if (!r.ok) {
                    toast(r.message ?? 'Не удалось удалить.');
                    return;
                  }
                  toast(r.data.mode === 'deleted' ? 'Товар удалён' : 'Товар отправлен в архив');
                  router.push('/admin/produkty');
                })
              }
            >
              Удалить
            </Button>
          </>
        }
      >
        <Field label={`Для подтверждения введите SKU: ${product?.values.sku ?? ''}`}>
          <Input
            data
            value={confirmSku}
            onChange={(e) => setConfirmSku(e.target.value)}
            data-autofocus
          />
        </Field>
      </Dialog>
    </form>
  );
}

function VariantOptions({ index, form }: { index: number; form: ProductForm }) {
  const options = useFieldArray({ control: form.control, name: `variants.${index}.options` });
  return (
    <div className="flex flex-col gap-2">
      {options.fields.map((o, j) => (
        <div
          key={o.id}
          className="grid gap-2 md:grid-cols-[140px_repeat(4,minmax(0,1fr))_auto] [&>*]:min-w-0"
        >
          <input
            placeholder="color"
            className="data h-9 rounded border border-border-strong px-2 text-sm min-w-0 max-w-full"
            {...form.register(`variants.${index}.options.${j}.optionKey`)}
          />
          <input
            placeholder="SK"
            className="h-9 rounded border border-border-strong px-2 text-sm min-w-0 max-w-full"
            {...form.register(`variants.${index}.options.${j}.valueSk`)}
          />
          <input
            placeholder="EN"
            className="h-9 rounded border border-border-strong px-2 text-sm min-w-0 max-w-full"
            {...form.register(`variants.${index}.options.${j}.valueEn`)}
          />
          <input
            placeholder="DE"
            className="h-9 rounded border border-border-strong px-2 text-sm min-w-0 max-w-full"
            {...form.register(`variants.${index}.options.${j}.valueDe`)}
          />
          <input
            placeholder="UK"
            className="h-9 rounded border border-border-strong px-2 text-sm min-w-0 max-w-full"
            {...form.register(`variants.${index}.options.${j}.valueUk`)}
          />
          <button
            type="button"
            aria-label="Удалить опцию"
            onClick={() => options.remove(j)}
            className="rounded p-2 text-steel hover:bg-surface hover:text-error"
          >
            <Trash2 className="size-4" aria-hidden="true" strokeWidth={1.5} />
          </button>
        </div>
      ))}
      <button
        type="button"
        className="self-start text-sm font-semibold"
        onClick={() =>
          options.append({ optionKey: 'color', valueSk: '', valueEn: '', valueDe: '', valueUk: '' })
        }
      >
        + Добавить опцию
      </button>
    </div>
  );
}
