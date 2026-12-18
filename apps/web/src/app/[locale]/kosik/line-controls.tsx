'use client';

import * as React from 'react';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { removeCartItem, updateCartItem } from '@/lib/cart/actions';

/** Quantity stepper + remove; optimistic UI with rollback on error. */
export function CartLineControls({
  itemId,
  quantity,
  max,
  isService,
}: {
  itemId: string;
  quantity: number;
  max: number;
  isService: boolean;
}) {
  const t = useTranslations('cart');
  const router = useRouter();
  const [optimistic, setOptimistic] = React.useState(quantity);
  const [pending, startTransition] = React.useTransition();
  React.useEffect(() => setOptimistic(quantity), [quantity]);

  const change = (next: number) => {
    const previous = optimistic;
    setOptimistic(next);
    startTransition(async () => {
      const r =
        next === 0
          ? await removeCartItem(itemId)
          : await updateCartItem({ itemId, quantity: next });
      if (!r.ok) {
        setOptimistic(previous);
        toast(t(r.code === 'INSUFFICIENT_STOCK' ? 'errors.insufficientStock' : 'errors.generic'));
        return;
      }
      window.dispatchEvent(new Event('terra:cart'));
      if (next === 0) toast(t('removed'));
      router.refresh();
    });
  };

  const btn =
    'inline-flex size-10 items-center justify-center rounded border border-border-strong bg-paper hover:border-ink disabled:opacity-40';
  return (
    <div className="flex items-center gap-3">
      {!isService ? (
        <div className="inline-flex items-center gap-1" role="group" aria-label={t('quantity')}>
          <button
            type="button"
            className={btn}
            onClick={() => change(optimistic - 1)}
            disabled={pending || optimistic <= 1}
            aria-label={t('decrease')}
          >
            <Minus className="size-4" aria-hidden="true" strokeWidth={1.5} />
          </button>
          <span className="data w-8 text-center" aria-live="polite">
            {optimistic}
          </span>
          <button
            type="button"
            className={btn}
            onClick={() => change(optimistic + 1)}
            disabled={pending || optimistic >= Math.min(20, max)}
            aria-label={t('increase')}
          >
            <Plus className="size-4" aria-hidden="true" strokeWidth={1.5} />
          </button>
        </div>
      ) : null}
      <button
        type="button"
        onClick={() => change(0)}
        disabled={pending}
        className="inline-flex h-10 items-center gap-1 rounded px-2 text-sm text-steel hover:bg-surface hover:text-ink"
      >
        <Trash2 className="size-4" aria-hidden="true" strokeWidth={1.5} />
        {t('remove')}
      </button>
    </div>
  );
}
