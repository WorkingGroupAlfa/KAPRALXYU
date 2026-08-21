'use client';

import * as React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { deleteBanner, saveBanner } from '@/lib/admin/actions/content';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';

interface Banner {
  id?: string;
  key: string;
  placement: 'home_top' | 'category_top' | 'checkout';
  titleSk: string;
  titleEn: string;
  titleDe: string;
  titleUk: string;
  bodySk: string;
  bodyEn: string;
  bodyDe: string;
  bodyUk: string;
  ctaLabelSk: string;
  ctaLabelEn: string;
  ctaLabelDe: string;
  ctaLabelUk: string;
  ctaHref: string;
  startsAt: string;
  endsAt: string;
  isActive: boolean;
  sortOrder: number;
}

const EMPTY: Banner = {
  key: '',
  placement: 'home_top',
  titleSk: '',
  titleEn: '',
  titleDe: '',
  titleUk: '',
  bodySk: '',
  bodyEn: '',
  bodyDe: '',
  bodyUk: '',
  ctaLabelSk: '',
  ctaLabelEn: '',
  ctaLabelDe: '',
  ctaLabelUk: '',
  ctaHref: '',
  startsAt: '',
  endsAt: '',
  isActive: false,
  sortOrder: 0,
};

export function BannersEditor({ rows }: { rows: Banner[] }) {
  const router = useRouter();
  const [editing, setEditing] = React.useState<Banner | null>(null);
  const [pending, startTransition] = React.useTransition();

  const save = () => {
    if (!editing) return;
    startTransition(async () => {
      const r = await saveBanner({
        ...editing,
        startsAt: editing.startsAt ? new Date(editing.startsAt).toISOString() : null,
        endsAt: editing.endsAt ? new Date(editing.endsAt).toISOString() : null,
      });
      toast(r.ok ? 'Баннер сохранён' : (r.message ?? 'Не удалось сохранить.'));
      if (r.ok) {
        setEditing(null);
        router.refresh();
      }
    });
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        {rows.map((b) => (
          <div
            key={b.id}
            className="flex flex-wrap items-center gap-3 rounded border border-border bg-paper p-3 text-sm"
          >
            <span className="data text-xs text-steel">{b.placement}</span>
            <span className="font-semibold">{b.titleSk}</span>
            <span className="text-xs text-steel">
              {b.startsAt || '…'} – {b.endsAt || '…'} · {b.isActive ? 'активен' : 'выключен'}
            </span>
            <span className="ml-auto flex gap-2">
              <button
                type="button"
                className="text-sm font-semibold hover:underline"
                onClick={() => setEditing(b)}
              >
                Изменить
              </button>
              <button
                type="button"
                aria-label="Удалить"
                className="rounded p-1 text-steel hover:text-error"
                onClick={() =>
                  startTransition(async () => {
                    if (!b.id) return;
                    await deleteBanner(b.id);
                    router.refresh();
                  })
                }
              >
                <Trash2 className="size-4" aria-hidden="true" strokeWidth={1.5} />
              </button>
            </span>
          </div>
        ))}
        {rows.length === 0 ? <p className="text-sm text-steel">Баннеров нет.</p> : null}
      </div>
      {editing ? (
        <form
          className="grid gap-3 rounded border border-border bg-paper p-4 md:grid-cols-3"
          onSubmit={(e) => {
            e.preventDefault();
            save();
          }}
        >
          <Field label="Ключ" required>
            <Input
              data
              value={editing.key}
              onChange={(e) => setEditing({ ...editing, key: e.target.value })}
            />
          </Field>
          <Field label="Размещение">
            <Select
              value={editing.placement}
              onChange={(e) =>
                setEditing({ ...editing, placement: e.target.value as Banner['placement'] })
              }
              options={[
                { value: 'home_top', label: 'Главная страница (сверху)' },
                { value: 'category_top', label: 'Категории (сверху)' },
                { value: 'checkout', label: 'Оформление заказа' },
              ]}
            />
          </Field>
          <Field label="Порядок">
            <Input
              type="number"
              data
              value={editing.sortOrder}
              onChange={(e) => setEditing({ ...editing, sortOrder: Number(e.target.value) || 0 })}
            />
          </Field>
          {(['Sk', 'En', 'De', 'Uk'] as const).map((l) => (
            <fieldset key={l} className="flex flex-col gap-2 rounded border border-border p-3">
              <legend className="px-1 text-xs font-semibold">{l.toUpperCase()}</legend>
              <Field label="Заголовок" required>
                <Input
                  value={editing[`title${l}`]}
                  onChange={(e) => setEditing({ ...editing, [`title${l}`]: e.target.value })}
                />
              </Field>
              <Field label="Текст">
                <Textarea
                  rows={2}
                  value={editing[`body${l}`]}
                  onChange={(e) => setEditing({ ...editing, [`body${l}`]: e.target.value })}
                />
              </Field>
              <Field label="Текст кнопки">
                <Input
                  value={editing[`ctaLabel${l}`]}
                  onChange={(e) => setEditing({ ...editing, [`ctaLabel${l}`]: e.target.value })}
                />
              </Field>
            </fieldset>
          ))}
          <Field label="Ссылка кнопки">
            <Input
              data
              value={editing.ctaHref}
              onChange={(e) => setEditing({ ...editing, ctaHref: e.target.value })}
              placeholder="/klimatizacie"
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
          <label className="flex items-center gap-2 text-sm md:col-span-3">
            <input
              type="checkbox"
              className="size-5 shrink-0 accent-frost"
              checked={editing.isActive}
              onChange={(e) => setEditing({ ...editing, isActive: e.target.checked })}
            />
            Активен
          </label>
          <div className="flex gap-2 md:col-span-3">
            <Button type="submit" loading={pending}>
              Сохранить баннер
            </Button>
            <Button type="button" variant="ghost" onClick={() => setEditing(null)}>
              Отмена
            </Button>
          </div>
        </form>
      ) : (
        <Button
          type="button"
          variant="secondary"
          size="sm"
          className="self-start"
          onClick={() => setEditing({ ...EMPTY })}
        >
          <Plus className="size-4" aria-hidden="true" strokeWidth={2} /> Новый баннер
        </Button>
      )}
    </div>
  );
}
