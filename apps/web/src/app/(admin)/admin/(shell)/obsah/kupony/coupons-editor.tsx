'use client';

import * as React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { deleteCoupon, saveCoupon } from '@/lib/admin/actions/content';
import { fmt } from '@/lib/admin/format';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';

interface Coupon {
  id?: string;
  code: string;
  kind: 'PERCENT' | 'FIXED' | 'FREE_SHIPPING';
  /** PERCENT: basis points; FIXED: cents. */
  value: number;
  minOrderCents: number | null;
  maxUses: number | null;
  usedCount?: number;
  startsAt: string;
  endsAt: string;
  appliesToCategoryId: string;
  isActive: boolean;
}

const EMPTY: Coupon = {
  code: '',
  kind: 'PERCENT',
  value: 1000,
  minOrderCents: null,
  maxUses: null,
  startsAt: '',
  endsAt: '',
  appliesToCategoryId: '',
  isActive: true,
};

const KIND_LABEL: Record<Coupon['kind'], string> = {
  PERCENT: 'Процент от товара',
  FIXED: 'Фиксированная сумма',
  FREE_SHIPPING: 'Бесплатная доставка',
};

function describe(c: Coupon): string {
  if (c.kind === 'PERCENT') return `${(c.value / 100).toLocaleString('sk-SK')} %`;
  if (c.kind === 'FIXED') return fmt.money(c.value);
  return 'doprava zdarma';
}

export function CouponsEditor({
  rows,
  categories,
}: {
  rows: Coupon[];
  categories: Array<{ id: string; name: string }>;
}) {
  const router = useRouter();
  const [editing, setEditing] = React.useState<Coupon | null>(null);
  const [pending, startTransition] = React.useTransition();
  // The form edits the human units (percent, euro); the action receives basis points / cents.
  const [valueInput, setValueInput] = React.useState('');

  const open = (c: Coupon) => {
    setEditing(c);
    setValueInput(
      c.kind === 'PERCENT'
        ? String(c.value / 100)
        : c.kind === 'FIXED'
          ? (c.value / 100).toFixed(2)
          : '',
    );
  };

  const save = () => {
    if (!editing) return;
    const n = Number(valueInput.replace(',', '.'));
    const value =
      editing.kind === 'PERCENT'
        ? Math.round(n * 100)
        : editing.kind === 'FIXED'
          ? Math.round(n * 100)
          : 0;
    startTransition(async () => {
      const r = await saveCoupon({
        ...editing,
        value: Number.isFinite(value) ? value : 0,
        startsAt: editing.startsAt ? new Date(editing.startsAt).toISOString() : null,
        endsAt: editing.endsAt ? new Date(`${editing.endsAt}T23:59:59`).toISOString() : null,
        appliesToCategoryId: editing.appliesToCategoryId || null,
      });
      toast(r.ok ? 'Купон сохранён' : (r.message ?? 'Не удалось сохранить.'));
      if (r.ok) {
        setEditing(null);
        router.refresh();
      }
    });
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        {rows.map((c) => (
          <div
            key={c.id}
            className="flex flex-wrap items-center gap-3 rounded border border-border bg-paper p-3 text-sm"
          >
            <span className="data font-semibold">{c.code}</span>
            <span>{describe(c)}</span>
            <span className="text-xs text-steel">
              {c.startsAt || '…'} – {c.endsAt || '…'} · использован раз: {c.usedCount ?? 0}
              {c.maxUses ? ` / ${c.maxUses}` : ''} · {c.isActive ? 'активен' : 'выключен'}
              {c.minOrderCents ? ` · min. ${fmt.money(c.minOrderCents)}` : ''}
              {c.appliesToCategoryId
                ? ` · ${categories.find((x) => x.id === c.appliesToCategoryId)?.name ?? 'категория'}`
                : ''}
            </span>
            <span className="ml-auto flex gap-2">
              <button
                type="button"
                className="text-sm font-semibold hover:underline"
                onClick={() => open(c)}
              >
                Изменить
              </button>
              <button
                type="button"
                aria-label="Удалить"
                className="rounded p-1 text-steel hover:text-error"
                onClick={() =>
                  startTransition(async () => {
                    if (!c.id) return;
                    await deleteCoupon(c.id);
                    router.refresh();
                  })
                }
              >
                <Trash2 className="size-4" aria-hidden="true" strokeWidth={1.5} />
              </button>
            </span>
          </div>
        ))}
        {rows.length === 0 ? <p className="text-sm text-steel">Купонов нет.</p> : null}
      </div>
      {editing ? (
        <form
          className="grid gap-3 rounded border border-border bg-paper p-4 md:grid-cols-3"
          onSubmit={(e) => {
            e.preventDefault();
            save();
          }}
        >
          <Field
            label="Код"
            required
            hint="Заглавные буквы, цифры, дефис. Клиент вводит его в корзине."
          >
            <Input
              data
              value={editing.code}
              onChange={(e) => setEditing({ ...editing, code: e.target.value.toUpperCase() })}
            />
          </Field>
          <Field label="Тип">
            <Select
              value={editing.kind}
              onChange={(e) => {
                const kind = e.target.value as Coupon['kind'];
                setEditing({ ...editing, kind });
                if (kind === 'FREE_SHIPPING') setValueInput('');
              }}
              options={(Object.keys(KIND_LABEL) as Coupon['kind'][]).map((k) => ({
                value: k,
                label: KIND_LABEL[k],
              }))}
            />
          </Field>
          <Field
            label={
              editing.kind === 'PERCENT'
                ? 'Скидка в %'
                : editing.kind === 'FIXED'
                  ? 'Скидка в €'
                  : 'Значение'
            }
            required={editing.kind !== 'FREE_SHIPPING'}
          >
            <Input
              data
              inputMode="decimal"
              disabled={editing.kind === 'FREE_SHIPPING'}
              value={valueInput}
              onChange={(e) => setValueInput(e.target.value)}
            />
          </Field>
          <Field label="Минимальная сумма товара (€)">
            <Input
              data
              inputMode="decimal"
              value={editing.minOrderCents === null ? '' : (editing.minOrderCents / 100).toFixed(2)}
              onChange={(e) => {
                const n = Number(e.target.value.replace(',', '.'));
                setEditing({
                  ...editing,
                  minOrderCents:
                    e.target.value.trim() === '' || !Number.isFinite(n)
                      ? null
                      : Math.round(n * 100),
                });
              }}
            />
          </Field>
          <Field label="Макс. число использований" hint="Пусто = без лимита">
            <Input
              type="number"
              data
              min={1}
              value={editing.maxUses ?? ''}
              onChange={(e) =>
                setEditing({ ...editing, maxUses: e.target.value ? Number(e.target.value) : null })
              }
            />
          </Field>
          <Field label="Только для категории">
            <Select
              value={editing.appliesToCategoryId}
              onChange={(e) => setEditing({ ...editing, appliesToCategoryId: e.target.value })}
              options={[
                { value: '', label: 'Все товары' },
                ...categories.map((c) => ({ value: c.id, label: c.name })),
              ]}
            />
          </Field>
          <Field label="Действует с">
            <Input
              type="date"
              data
              value={editing.startsAt}
              onChange={(e) => setEditing({ ...editing, startsAt: e.target.value })}
            />
          </Field>
          <Field label="Действует до">
            <Input
              type="date"
              data
              value={editing.endsAt}
              onChange={(e) => setEditing({ ...editing, endsAt: e.target.value })}
            />
          </Field>
          <label className="flex items-center gap-2 self-end text-sm">
            <input
              type="checkbox"
              checked={editing.isActive}
              onChange={(e) => setEditing({ ...editing, isActive: e.target.checked })}
            />
            Активен
          </label>
          <div className="flex gap-2 md:col-span-3">
            <Button type="submit" disabled={pending}>
              Сохранить
            </Button>
            <Button type="button" variant="ghost" onClick={() => setEditing(null)}>
              Отмена
            </Button>
          </div>
        </form>
      ) : (
        <div>
          <Button type="button" variant="secondary" onClick={() => open({ ...EMPTY })}>
            <Plus className="size-4" aria-hidden="true" strokeWidth={1.5} /> Новый купон
          </Button>
        </div>
      )}
    </div>
  );
}
