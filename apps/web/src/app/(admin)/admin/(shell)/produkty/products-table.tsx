'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import type { ProductRow } from '@/lib/admin/queries/products';
import { bulkProducts, updateVariantPrice, setStock } from '@/lib/admin/actions/products';
import { fmt } from '@/lib/admin/format';
import { InlineNumberCell, parseEur, parseInt10 } from '@/components/admin/inline-cell';
import { TranslationDots } from '@/components/admin/ui';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { Input } from '@/components/ui/input';

const STATUS_LABEL = { DRAFT: 'Черновик', ACTIVE: 'Активен', ARCHIVED: 'Архив' } as const;
const STATUS_VARIANT = { DRAFT: 'neutral', ACTIVE: 'success', ARCHIVED: 'error' } as const;

/**
 * Products table with inline price/stock editing (the daily job) and bulk actions on the selection.
 * Sorting/pagination/filters live in the URL (server); this island only handles cell edits and selection.
 */
export function ProductsTable({
  rows,
  canPrice,
  canStock,
  categories,
}: {
  rows: ProductRow[];
  canPrice: boolean;
  canStock: boolean;
  categories: Array<{ id: string; name: string; depth: number }>;
}) {
  const router = useRouter();
  const [selected, setSelected] = React.useState<Set<string>>(new Set());
  const [bulk, setBulk] = React.useState<'price_percent' | 'status' | 'category'>('price_percent');
  const [percent, setPercent] = React.useState('');
  const [status, setStatus] = React.useState<'DRAFT' | 'ACTIVE' | 'ARCHIVED'>('ACTIVE');
  const [categoryId, setCategoryId] = React.useState(categories[0]?.id ?? '');
  const [pending, startTransition] = React.useTransition();
  const allSelected = rows.length > 0 && rows.every((r) => selected.has(r.id));

  const toggleAll = () => setSelected(allSelected ? new Set() : new Set(rows.map((r) => r.id)));
  const toggle = (id: string) =>
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  const runBulk = () => {
    const ids = [...selected];
    startTransition(async () => {
      const result =
        bulk === 'price_percent'
          ? await bulkProducts({
              kind: 'price_percent',
              ids,
              percent: Number(percent.replace(',', '.')),
            })
          : bulk === 'status'
            ? await bulkProducts({ kind: 'status', ids, status })
            : await bulkProducts({ kind: 'category', ids, categoryId });
      if (!result.ok) {
        toast(result.message ?? 'Массовое действие не выполнено.');
        return;
      }
      toast(
        `Изменено: ${result.data.affected}${result.data.skipped.length ? `, пропущено: ${result.data.skipped.length} (не выполнены условия публикации)` : ''}`,
      );
      setSelected(new Set());
      router.refresh();
    });
  };

  return (
    <div>
      {selected.size > 0 ? (
        <div
          className="mb-3 flex flex-wrap items-end gap-3 rounded border border-frost bg-frost-tint p-3 text-sm"
          role="region"
          aria-label="Массовые действия"
        >
          <span className="font-semibold">Выбрано: {selected.size}</span>
          <label className="flex flex-col gap-1">
            <span className="text-xs text-steel">Действие</span>
            <Select
              value={bulk}
              onChange={(e) => setBulk(e.target.value as typeof bulk)}
              options={[
                ...(canPrice ? [{ value: 'price_percent', label: 'Изменить цену на %' }] : []),
                { value: 'status', label: 'Изменить статус' },
                { value: 'category', label: 'Перенести в категорию' },
              ]}
              className="h-9 min-w-48 py-0"
            />
          </label>
          {bulk === 'price_percent' ? (
            <label className="flex flex-col gap-1">
              <span className="text-xs text-steel">Изменение в % (напр. -5 или 3)</span>
              <Input
                value={percent}
                onChange={(e) => setPercent(e.target.value)}
                className="h-9 w-32"
                inputMode="decimal"
                data
              />
            </label>
          ) : bulk === 'status' ? (
            <label className="flex flex-col gap-1">
              <span className="text-xs text-steel">Новый статус</span>
              <Select
                value={status}
                onChange={(e) => setStatus(e.target.value as typeof status)}
                options={[
                  { value: 'ACTIVE', label: 'Активен' },
                  { value: 'DRAFT', label: 'Черновик' },
                  { value: 'ARCHIVED', label: 'Архив' },
                ]}
                className="h-9 py-0"
              />
            </label>
          ) : (
            <label className="flex flex-col gap-1">
              <span className="text-xs text-steel">Категория</span>
              <Select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                options={categories.map((c) => ({
                  value: c.id,
                  label: `${'— '.repeat(c.depth)}${c.name}`,
                }))}
                className="h-9 min-w-56 py-0"
              />
            </label>
          )}
          <Button
            size="sm"
            onClick={runBulk}
            loading={pending}
            disabled={bulk === 'price_percent' && percent.trim() === ''}
          >
            Применить
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setSelected(new Set())}>
            Снять выделение
          </Button>
        </div>
      ) : null}
      <div
        tabIndex={0}
        className="overflow-x-auto rounded border border-border bg-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-frost"
      >
        <table className="w-full min-w-[46rem] text-sm">
          <thead className="border-b border-border-strong text-left text-xs uppercase tracking-wide text-steel">
            <tr>
              <th className="w-10 px-3 py-2">
                <input
                  type="checkbox"
                  aria-label="Выбрать все на странице"
                  checked={allSelected}
                  onChange={toggleAll}
                  className="size-5 shrink-0 accent-frost"
                />
              </th>
              <th className="px-3 py-2">Товар</th>
              <th className="px-3 py-2">Категория</th>
              <th className="px-3 py-2 text-right">Цена с НДС</th>
              <th className="px-3 py-2 text-right">На складе</th>
              <th className="px-3 py-2">Переводы</th>
              <th className="px-3 py-2">Этикетка</th>
              <th className="px-3 py-2">Статус</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((r) => (
              <tr key={r.id} className={selected.has(r.id) ? 'bg-frost-tint/60' : undefined}>
                <td className="px-3 py-2">
                  <input
                    type="checkbox"
                    aria-label={`Выбрать ${r.name}`}
                    checked={selected.has(r.id)}
                    onChange={() => toggle(r.id)}
                    className="size-5 shrink-0 accent-frost"
                  />
                </td>
                <td className="px-3 py-2">
                  <Link
                    href={`/admin/produkty/${r.id}`}
                    className="font-semibold no-underline hover:underline"
                  >
                    {r.name}
                  </Link>
                  <span className="data block text-xs text-steel">
                    {r.sku}
                    {r.variantCount > 1 ? ` · вариантов: ${r.variantCount}` : ''}
                    {r.brandName ? ` · ${r.brandName}` : ''}
                  </span>
                </td>
                <td className="px-3 py-2 text-steel">{r.categoryName}</td>
                <td className="px-3 py-2 text-right">
                  <InlineNumberCell
                    value={r.priceCents}
                    label={`Цена ${r.sku}`}
                    format={fmt.money}
                    parse={parseEur}
                    step="0.01"
                    disabled={!canPrice || r.variantCount > 1}
                    onSave={async (next) => {
                      const res = await updateVariantPrice({
                        variantId: r.variantId,
                        priceCents: next,
                      });
                      return res.ok ? { ok: true } : { ok: false, message: res.message };
                    }}
                  />
                </td>
                <td className="px-3 py-2 text-right">
                  {r.type === 'SERVICE' ? (
                    <span className="text-steel">—</span>
                  ) : (
                    <>
                      <InlineNumberCell
                        value={r.onHand}
                        label={`Остаток ${r.sku}`}
                        format={(v) => `${v} шт.`}
                        parse={parseInt10}
                        disabled={!canStock || r.variantCount > 1}
                        className={r.onHand <= r.reorderPoint ? 'text-warning' : undefined}
                        onSave={async (next) => {
                          const res = await setStock({
                            variantId: r.variantId,
                            quantityOnHand: next,
                            reason: 'MANUAL',
                          });
                          return res.ok ? { ok: true } : { ok: false, message: res.message };
                        }}
                      />
                      {r.reserved ? (
                        <span className="block text-xs text-steel">rez. {r.reserved}</span>
                      ) : null}
                    </>
                  )}
                </td>
                <td className="px-3 py-2">
                  <TranslationDots done={r.translations} />
                </td>
                <td className="px-3 py-2">
                  {r.needsEnergyLabel ? (
                    r.hasEnergyLabel ? (
                      <Badge variant="success" data>
                        {r.energyClassCooling ?? 'OK'}
                      </Badge>
                    ) : (
                      <Badge variant="error">нет</Badge>
                    )
                  ) : (
                    <span className="text-steel">—</span>
                  )}
                </td>
                <td className="px-3 py-2">
                  <Badge variant={STATUS_VARIANT[r.status]}>{STATUS_LABEL[r.status]}</Badge>
                </td>
              </tr>
            ))}
            {rows.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-3 py-8 text-center text-steel">
                  Нет товаров, соответствующих фильтру.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
