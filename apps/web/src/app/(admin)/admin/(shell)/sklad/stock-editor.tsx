'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { setReorderPoint, setStock } from '@/lib/admin/actions/products';
import { Button } from '@/components/ui/button';

interface VariantRow {
  id: string;
  sku: string;
  name: string;
  onHand: number;
  reserved: number;
  reorderPoint: number;
  leadTimeDays: number;
  isService: boolean;
}

/** Search + per-row quantity input (Enter saves) — optimised for a scanner and a phone. */
export function StockEditor({ query, variants }: { query: string; variants: VariantRow[] }) {
  const router = useRouter();
  const searchRef = React.useRef<HTMLInputElement>(null);
  const [rows, setRows] = React.useState(variants);
  React.useEffect(() => setRows(variants), [variants]);
  React.useEffect(() => {
    if (rows.length !== 1) searchRef.current?.focus();
  }, [rows.length]);

  return (
    <div className="flex flex-col gap-4">
      <form method="get" className="flex gap-2 rounded border border-border bg-paper p-3">
        <label htmlFor="stock-q" className="sr-only">
          SKU, EAN или название
        </label>
        <input
          id="stock-q"
          ref={searchRef}
          name="q"
          defaultValue={query}
          placeholder="SKU, EAN или название — отсканируйте или введите"
          autoComplete="off"
          className="data h-14 flex-1 rounded border border-border-strong px-4 text-lg min-w-0 max-w-full"
          autoFocus
        />
        <Button type="submit" size="lg">
          Поиск
        </Button>
      </form>
      {query && rows.length === 0 ? (
        <p className="text-sm text-steel">
          Ничего не найдено по запросу «{query}». Попробуйте часть SKU или названия.
        </p>
      ) : null}
      <ul className="flex flex-col gap-3">
        {rows.map((v) => (
          <StockRow
            key={v.id}
            row={v}
            autoFocus={rows.length === 1}
            onSaved={(next) => {
              setRows((rs) => rs.map((r) => (r.id === v.id ? { ...r, ...next } : r)));
              router.refresh();
            }}
          />
        ))}
      </ul>
    </div>
  );
}

function StockRow({
  row,
  autoFocus,
  onSaved,
}: {
  row: VariantRow;
  autoFocus: boolean;
  onSaved: (next: Partial<VariantRow>) => void;
}) {
  const [qty, setQty] = React.useState(String(row.onHand));
  const [reason, setReason] = React.useState<'MANUAL' | 'RECEIPT' | 'CORRECTION' | 'RETURN'>(
    'RECEIPT',
  );
  const [note, setNote] = React.useState('');
  const [reorder, setReorder] = React.useState(String(row.reorderPoint));
  const [pending, startTransition] = React.useTransition();
  React.useEffect(() => setQty(String(row.onHand)), [row.onHand]);

  const save = () => {
    const next = Number(qty);
    if (!Number.isInteger(next) || next < 0) {
      toast('Введите целое неотрицательное число.');
      return;
    }
    const previous = row.onHand;
    onSaved({ onHand: next });
    startTransition(async () => {
      const r = await setStock({
        variantId: row.id,
        quantityOnHand: next,
        reason,
        note: note || undefined,
      });
      if (!r.ok) {
        onSaved({ onHand: previous });
        toast(r.message ?? 'Не удалось сохранить.');
        return;
      }
      toast(`${row.sku}: ${previous} → ${next} (${r.data.delta > 0 ? '+' : ''}${r.data.delta})`);
      setNote('');
    });
  };

  return (
    <li className="rounded border border-border bg-paper p-4">
      <div className="flex flex-wrap items-baseline gap-x-3">
        <span className="data text-lg font-semibold">{row.sku}</span>
        <span className="text-steel">{row.name}</span>
      </div>
      {row.isService ? (
        <p className="mt-2 text-sm text-steel">Услуга — без складского учёта.</p>
      ) : (
        <div className="mt-3 grid gap-3 md:grid-cols-[160px_180px_1fr_auto] md:items-end">
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-xs text-steel">
              Новое количество (сейчас {row.onHand}, зарезервировано {row.reserved})
            </span>
            <input
              type="number"
              inputMode="numeric"
              min={0}
              value={qty}
              autoFocus={autoFocus}
              onFocus={(e) => e.target.select()}
              onChange={(e) => setQty(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  save();
                }
              }}
              className="data h-14 rounded border border-border-strong px-3 text-2xl min-w-0 max-w-full"
              aria-label={`Новое количество для ${row.sku}`}
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-xs text-steel">Причина</span>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value as typeof reason)}
              className="h-14 rounded border border-border-strong bg-paper px-2 min-w-0 max-w-full"
            >
              <option value="RECEIPT">Приход товара</option>
              <option value="CORRECTION">Инвентаризация / корректировка</option>
              <option value="RETURN">Возврат</option>
              <option value="MANUAL">Ручная корректировка</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-xs text-steel">Заметка (необязательно)</span>
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="h-14 rounded border border-border-strong px-3 min-w-0 max-w-full"
              placeholder="напр. поставка DAI 08/26"
            />
          </label>
          <Button size="lg" onClick={save} loading={pending}>
            Сохранить (Enter)
          </Button>
        </div>
      )}
      {!row.isService ? (
        <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
          <span className="text-steel">Точка дозаказа:</span>
          <input
            type="number"
            min={0}
            value={reorder}
            onChange={(e) => setReorder(e.target.value)}
            className="data h-9 w-24 rounded border border-border-strong px-2 min-w-0 max-w-full"
            aria-label="Точка дозаказа"
          />
          <button
            type="button"
            className="text-sm font-semibold hover:underline"
            onClick={() =>
              startTransition(async () => {
                const r = await setReorderPoint({
                  variantId: row.id,
                  reorderPoint: Number(reorder) || 0,
                });
                toast(r.ok ? 'Точка дозаказа сохранена' : 'Не удалось сохранить.');
              })
            }
          >
            Сохранить точку дозаказа
          </button>
          <span className="text-steel">Dodacia lehota: {row.leadTimeDays} d</span>
        </div>
      ) : null}
    </li>
  );
}
