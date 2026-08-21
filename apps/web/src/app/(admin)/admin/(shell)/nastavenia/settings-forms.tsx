'use client';

import * as React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import {
  saveCompany,
  saveNumericSettings,
  savePolicyVersion,
  saveShippingMethod,
  saveVatRate,
  type CompanySettings,
  type NumericSettings,
} from '@/lib/admin/actions/settings';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

function useSave<T>(fn: (v: T) => Promise<{ ok: boolean; message?: string }>, okText: string) {
  const router = useRouter();
  const [pending, startTransition] = React.useTransition();
  const save = (v: T) =>
    startTransition(async () => {
      const r = await fn(v);
      toast(r.ok ? okText : (r.message ?? 'Не удалось сохранить.'));
      if (r.ok) router.refresh();
    });
  return { pending, save };
}

const COMPANY_FIELDS: Array<{ key: keyof CompanySettings; label: string; data?: boolean }> = [
  { key: 'legalName', label: 'Наименование компании' },
  { key: 'street', label: 'Улица и дом' },
  { key: 'postalCode', label: 'Индекс', data: true },
  { key: 'city', label: 'Город' },
  { key: 'ico', label: 'IČO', data: true },
  { key: 'dic', label: 'DIČ', data: true },
  { key: 'icDph', label: 'IČ DPH', data: true },
  { key: 'registry', label: 'Запись в реестре' },
  { key: 'phone', label: 'Телефон', data: true },
  { key: 'email', label: 'E-mail' },
  { key: 'iban', label: 'IBAN (для проформ)', data: true },
  { key: 'bic', label: 'BIC', data: true },
  { key: 'serviceRegion', label: 'Сервисная зона (монтаж и сервис)' },
  { key: 'supervisor', label: 'Надзорный орган (SOI)' },
];

export function CompanyForm({ initial }: { initial: CompanySettings }) {
  const [v, setV] = React.useState<CompanySettings>(initial);
  const { pending, save } = useSave(saveCompany, 'Данные компании сохранены');
  return (
    <form
      className="grid gap-3 md:grid-cols-2"
      onSubmit={(e) => {
        e.preventDefault();
        save(v);
      }}
    >
      {COMPANY_FIELDS.map((f) => (
        <Field
          key={f.key}
          label={f.label}
          className={
            ['registry', 'legalName', 'supervisor'].includes(f.key) ? 'md:col-span-2' : undefined
          }
        >
          <Input
            data={f.data}
            value={v[f.key]}
            onChange={(e) => setV({ ...v, [f.key]: e.target.value })}
          />
        </Field>
      ))}
      <div className="md:col-span-2">
        <Button type="submit" loading={pending}>
          Сохранить
        </Button>
      </div>
    </form>
  );
}

const NUMERIC_FIELDS: Array<{
  key: keyof NumericSettings;
  label: string;
  unit: 'EUR' | 'м' | 'мин' | 'этаж';
}> = [
  { key: 'checkout.codFeeCents', label: 'Комиссия за наложенный платёж', unit: 'EUR' },
  { key: 'checkout.codMaxTotalCents', label: 'Наложенный платёж до суммы', unit: 'EUR' },
  { key: 'checkout.reservationTtlMinutes', label: 'Резерв склада при заказе', unit: 'мин' },
  { key: 'installation.baseCents', label: 'Монтаж — база', unit: 'EUR' },
  { key: 'installation.includedPipeLengthM', label: 'Трубопровод в цене', unit: 'м' },
  { key: 'installation.extraMetreCents', label: 'Работа за каждый доп. метр', unit: 'EUR' },
  { key: 'installation.materialsCents', label: 'Материал — база', unit: 'EUR' },
  { key: 'installation.extraMetreMaterialCents', label: 'Материал за каждый доп. метр', unit: 'EUR' },
  { key: 'installation.floorSurchargeCents', label: 'Доплата за работу на высоте', unit: 'EUR' },
  { key: 'installation.floorSurchargeFrom', label: 'Доплата начиная с этажа', unit: 'этаж' },
  { key: 'installation.condensatePumpCents', label: 'Помпа конденсата', unit: 'EUR' },
];

export function NumericSettingsForm({ initial }: { initial: NumericSettings }) {
  const [v, setV] = React.useState<Record<string, string>>(
    Object.fromEntries(
      NUMERIC_FIELDS.map((f) => [
        f.key,
        f.unit === 'EUR' ? (initial[f.key] / 100).toFixed(2) : String(initial[f.key]),
      ]),
    ),
  );
  const { pending, save } = useSave(saveNumericSettings, 'Настройки сохранены');
  return (
    <form
      className="grid gap-3 md:grid-cols-2"
      onSubmit={(e) => {
        e.preventDefault();
        const out: Record<string, number> = {};
        for (const f of NUMERIC_FIELDS) {
          const n = Number((v[f.key] ?? '').replace(',', '.'));
          out[f.key] = f.unit === 'EUR' ? Math.round(n * 100) : Math.round(n);
        }
        save(out as unknown as NumericSettings);
      }}
    >
      {NUMERIC_FIELDS.map((f) => (
        <Field key={f.key} label={f.label}>
          <Input
            type="number"
            step={f.unit === 'EUR' ? '0.01' : '1'}
            suffix={f.unit === 'EUR' ? '€' : f.unit}
            data
            value={v[f.key] ?? ''}
            onChange={(e) => setV({ ...v, [f.key]: e.target.value })}
          />
        </Field>
      ))}
      <div className="md:col-span-2">
        <Button type="submit" loading={pending}>
          Сохранить
        </Button>
      </div>
    </form>
  );
}

interface ShippingMethodRow {
  id: string;
  key: string;
  fulfillmentKind: string;
  nameSk: string;
  nameEn: string;
  nameDe: string;
  nameUk: string;
  descriptionSk: string;
  descriptionEn: string;
  descriptionDe: string;
  descriptionUk: string;
  freeAboveCents: number | null;
  minLeadDays: number;
  maxLeadDays: number;
  isActive: boolean;
  sortOrder: number;
  rates: Array<{ maxWeightGrams: number | null; priceCents: number }>;
}

export function ShippingMethodsForm({ methods }: { methods: ShippingMethodRow[] }) {
  return (
    <div className="flex flex-col gap-4">
      {methods.map((m) => (
        <ShippingMethodEditor key={m.id} method={m} />
      ))}
    </div>
  );
}

function ShippingMethodEditor({ method }: { method: ShippingMethodRow }) {
  const [v, setV] = React.useState(method);
  const { pending, save } = useSave(saveShippingMethod, `${method.key}: сохранено`);
  return (
    <form
      className="rounded border border-border p-3"
      onSubmit={(e) => {
        e.preventDefault();
        save(v);
      }}
    >
      <div className="flex flex-wrap items-center gap-3">
        <span className="data text-xs text-steel">
          {v.key} · {v.fulfillmentKind}
        </span>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            className="size-5 shrink-0 accent-frost"
            checked={v.isActive}
            onChange={(e) => setV({ ...v, isActive: e.target.checked })}
          />{' '}
          Активен
        </label>
      </div>
      <div className="mt-2 grid gap-2 md:grid-cols-2">
        {(['Sk', 'En', 'De', 'Uk'] as const).map((l) => (
          <React.Fragment key={l}>
            <Field label={`Название ${l.toUpperCase()}`}>
              <Input
                value={v[`name${l}`]}
                onChange={(e) => setV({ ...v, [`name${l}`]: e.target.value })}
              />
            </Field>
          </React.Fragment>
        ))}
        {(['Sk', 'En', 'De', 'Uk'] as const).map((l) => (
          <Field key={l} label={`Описание ${l.toUpperCase()}`}>
            <Input
              value={v[`description${l}`]}
              onChange={(e) => setV({ ...v, [`description${l}`]: e.target.value })}
            />
          </Field>
        ))}
        <Field label="Бесплатно от (EUR)">
          <Input
            type="number"
            step="0.01"
            data
            value={v.freeAboveCents === null ? '' : (v.freeAboveCents / 100).toFixed(2)}
            onChange={(e) =>
              setV({
                ...v,
                freeAboveCents:
                  e.target.value === ''
                    ? null
                    : Math.round(Number(e.target.value.replace(',', '.')) * 100),
              })
            }
          />
        </Field>
        <Field label="Доставка от (дней)">
          <Input
            type="number"
            data
            value={v.minLeadDays}
            onChange={(e) => setV({ ...v, minLeadDays: Number(e.target.value) || 0 })}
          />
        </Field>
        <Field label="Доставка до (дней)">
          <Input
            type="number"
            data
            value={v.maxLeadDays}
            onChange={(e) => setV({ ...v, maxLeadDays: Number(e.target.value) || 0 })}
          />
        </Field>
      </div>
      <p className="mt-3 text-xs text-steel">
        Тарифы по весу (последний без лимита = все остальные):
      </p>
      <div className="mt-1 flex flex-col gap-1">
        {v.rates.map((r, i) => (
          <div key={i} className="flex flex-wrap items-center gap-2 text-sm">
            <Input
              type="number"
              data
              placeholder="до г (пусто = без лимита)"
              className="h-9 w-40 max-w-full"
              value={r.maxWeightGrams ?? ''}
              onChange={(e) =>
                setV({
                  ...v,
                  rates: v.rates.map((x, j) =>
                    j === i
                      ? {
                          ...x,
                          maxWeightGrams: e.target.value === '' ? null : Number(e.target.value),
                        }
                      : x,
                  ),
                })
              }
            />
            <span className="text-steel">g →</span>
            <Input
              type="number"
              step="0.01"
              data
              suffix="€"
              className="h-9 w-32"
              value={(r.priceCents / 100).toFixed(2)}
              onChange={(e) =>
                setV({
                  ...v,
                  rates: v.rates.map((x, j) =>
                    j === i
                      ? {
                          ...x,
                          priceCents: Math.round(Number(e.target.value.replace(',', '.')) * 100),
                        }
                      : x,
                  ),
                })
              }
            />
            <button
              type="button"
              aria-label="Удалить тариф"
              onClick={() => setV({ ...v, rates: v.rates.filter((_, j) => j !== i) })}
              className="rounded p-1 text-steel hover:text-error"
            >
              <Trash2 className="size-4" aria-hidden="true" strokeWidth={1.5} />
            </button>
          </div>
        ))}
        <button
          type="button"
          className="inline-flex items-center gap-1 self-start text-sm font-semibold"
          onClick={() =>
            setV({ ...v, rates: [...v.rates, { maxWeightGrams: null, priceCents: 0 }] })
          }
        >
          <Plus className="size-4" aria-hidden="true" strokeWidth={2} /> Добавить тариф
        </button>
      </div>
      <Button type="submit" size="sm" className="mt-3" loading={pending}>
        Сохранить
      </Button>
    </form>
  );
}

export function VatRatesForm({
  rates,
}: {
  rates: Array<{ countryCode: string; kind: string; rateBp: number; validFrom: string }>;
}) {
  const [draft, setDraft] = React.useState({
    countryCode: 'CZ',
    kind: 'STANDARD',
    rateBp: '2100',
    validFrom: new Date().toISOString().slice(0, 10),
  });
  const { pending, save } = useSave(saveVatRate, 'Ставка сохранена');
  return (
    <div className="flex flex-col gap-3 text-sm">
      <div
        tabIndex={0}
        className="overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-frost"
      >
        <table className="w-full">
          <thead className="text-left text-xs uppercase text-steel">
            <tr>
              <th className="py-1 pr-3">Страна</th>
              <th className="py-1 pr-3">Вид</th>
              <th className="py-1 pr-3 text-right">Ставка</th>
              <th className="py-1">Действует с</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rates.map((r) => (
              <tr key={`${r.countryCode}-${r.kind}-${r.validFrom}`}>
                <td className="data py-1 pr-3">{r.countryCode}</td>
                <td className="py-1 pr-3">{r.kind}</td>
                <td className="data py-1 pr-3 text-right">{(r.rateBp / 100).toFixed(2)} %</td>
                <td className="data py-1">{r.validFrom}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <form
        className="grid gap-2 sm:grid-cols-2 lg:grid-cols-[80px_minmax(0,1fr)_100px_minmax(0,1fr)_auto] lg:items-end [&_input]:min-w-0 [&>*]:min-w-0"
        onSubmit={(e) => {
          e.preventDefault();
          save({
            ...draft,
            rateBp: Math.round(Number(draft.rateBp)),
            validFrom: new Date(draft.validFrom).toISOString(),
          });
        }}
      >
        <Field label="Страна">
          <Input
            data
            value={draft.countryCode}
            onChange={(e) => setDraft({ ...draft, countryCode: e.target.value.toUpperCase() })}
            maxLength={2}
          />
        </Field>
        <Field label="Вид">
          <select
            value={draft.kind}
            onChange={(e) => setDraft({ ...draft, kind: e.target.value })}
            className="h-12 rounded border border-border-strong bg-paper px-2 min-w-0 max-w-full"
          >
            <option value="STANDARD">STANDARD</option>
            <option value="REDUCED">REDUCED</option>
            <option value="SUPER_REDUCED">SUPER_REDUCED</option>
            <option value="ZERO">ZERO</option>
          </select>
        </Field>
        <Field label="б. п. (2300 = 23 %)">
          <Input
            data
            value={draft.rateBp}
            onChange={(e) => setDraft({ ...draft, rateBp: e.target.value })}
          />
        </Field>
        <Field label="Действует с">
          <Input
            type="date"
            data
            value={draft.validFrom}
            onChange={(e) => setDraft({ ...draft, validFrom: e.target.value })}
          />
        </Field>
        <Button type="submit" size="md" loading={pending}>
          Добавить / изменить
        </Button>
      </form>
      <p className="text-xs text-steel">
        Ставки других стран ЕС применяются к потребителям с доставкой в соответствующую страну (OSS). SK: 23 % / 19 % / 5 % с 1. 1. 2025.
      </p>
    </div>
  );
}

export function PolicyVersionForm({ initial }: { initial: string }) {
  const [v, setV] = React.useState(initial);
  const { pending, save } = useSave(
    savePolicyVersion,
    'Версия политики сохранена — посетителям снова покажется баннер cookies.',
  );
  return (
    <form
      className="flex items-end gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        save(v);
      }}
    >
      <Field
        label="Версия (ГГГГ-ММ)"
        hint="Смена версии потребует нового согласия на cookies от всех посетителей."
      >
        <Input data value={v} onChange={(e) => setV(e.target.value)} />
      </Field>
      <Button type="submit" loading={pending}>
        Сохранить
      </Button>
    </form>
  );
}
