'use client';

import * as React from 'react';
import { toast } from 'sonner';
import { cn } from '@/lib/cn';

/**
 * Inline editable number cell for tables (price in EUR, stock in pcs). Click or Enter to edit,
 * Enter saves, Esc cancels, Tab moves on. Optimistic: the new value shows at once and rolls back
 * with a toast when the server rejects it.
 */
export function InlineNumberCell({
  value,
  onSave,
  format,
  parse,
  step,
  min = 0,
  label,
  className,
  disabled,
}: {
  value: number;
  onSave: (next: number) => Promise<{ ok: boolean; message?: string }>;
  format: (v: number) => string;
  /** Converts the typed string to the stored value (e.g. EUR → cents). */
  parse: (raw: string) => number | null;
  step?: string;
  min?: number;
  label: string;
  className?: string;
  disabled?: boolean;
}) {
  const [editing, setEditing] = React.useState(false);
  const [shown, setShown] = React.useState(value);
  const [draft, setDraft] = React.useState('');
  const [pending, setPending] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);
  React.useEffect(() => setShown(value), [value]);

  const begin = () => {
    if (disabled) return;
    setDraft(String(parse === parseEur ? shown / 100 : shown));
    setEditing(true);
    setTimeout(() => inputRef.current?.select(), 0);
  };

  const commit = async () => {
    const next = parse(draft);
    setEditing(false);
    if (next === null || next < min || next === shown) return;
    const previous = shown;
    setShown(next);
    setPending(true);
    const result = await onSave(next);
    setPending(false);
    if (!result.ok) {
      setShown(previous);
      toast(result.message ?? 'Не удалось сохранить. Попробуйте снова.');
    }
  };

  if (editing) {
    return (
      <input
        ref={inputRef}
        type="number"
        step={step}
        min={min}
        aria-label={label}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={() => void commit()}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            void commit();
          } else if (e.key === 'Escape') {
            setEditing(false);
          }
        }}
        className={cn(
          'data h-8 w-28 rounded border border-frost bg-paper px-2 text-right text-sm outline-none',
          className,
        )}
      />
    );
  }
  return (
    <button
      type="button"
      onClick={begin}
      disabled={disabled}
      aria-label={`${label}: ${format(shown)} — изменить`}
      className={cn(
        'data h-8 w-28 rounded border border-transparent px-2 text-right text-sm tabular-nums hover:border-border-strong disabled:cursor-not-allowed',
        pending && 'opacity-60',
        className,
      )}
    >
      {format(shown)}
    </button>
  );
}

export const parseEur = (raw: string): number | null => {
  const n = Number(raw.replace(',', '.'));
  return Number.isFinite(n) ? Math.round(n * 100) : null;
};
export const parseInt10 = (raw: string): number | null => {
  const n = Number(raw);
  return Number.isInteger(n) ? n : null;
};
