'use client';

import * as React from 'react';
import { Tag, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { applyCoupon, removeCoupon } from '@/lib/cart/actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

/**
 * Coupon entry on the cart page. The server validates the code against the current lines
 * (window, uses, minimum, category) and stores it on the cart; the page re-renders with the
 * discount. Invalid codes get a specific reason, never a generic error.
 */
export function CouponForm({
  applied,
}: {
  applied: { code: string; valid: boolean; reason: string | null } | null;
}) {
  const t = useTranslations('cart.coupon');
  const router = useRouter();
  const [code, setCode] = React.useState('');
  const [open, setOpen] = React.useState(Boolean(applied));
  const [error, setError] = React.useState<string | null>(null);
  const [pending, startTransition] = React.useTransition();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const r = await applyCoupon(code);
      if (!r.ok) {
        setError(t(`errors.${r.code}` as Parameters<typeof t>[0]));
        return;
      }
      setCode('');
      toast(t('applied', { code: r.data.code }));
      router.refresh();
    });
  };
  const remove = () =>
    startTransition(async () => {
      await removeCoupon();
      router.refresh();
    });

  if (applied) {
    return (
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded border border-border bg-surface px-3 py-2 text-sm">
        <span className="flex items-center gap-2">
          <Tag className="size-4 text-steel" aria-hidden="true" strokeWidth={1.5} />
          <span className="data font-semibold">{applied.code}</span>
          {!applied.valid ? (
            <span className="text-ember">
              {t(`errors.${applied.reason ?? 'NOT_FOUND'}` as Parameters<typeof t>[0])}
            </span>
          ) : null}
        </span>
        <button
          type="button"
          onClick={remove}
          disabled={pending}
          className="inline-flex min-h-6 items-center gap-1 text-steel hover:text-ink"
        >
          <X className="size-4" aria-hidden="true" strokeWidth={1.5} />
          {t('remove')}
        </button>
      </div>
    );
  }

  if (!open)
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-4 inline-flex min-h-6 items-center gap-2 text-sm font-semibold text-ink no-underline hover:underline"
      >
        <Tag className="size-4 text-steel" aria-hidden="true" strokeWidth={1.5} />
        {t('have')}
      </button>
    );

  return (
    <form onSubmit={submit} className="mt-4 flex flex-col gap-2 text-sm" noValidate>
      <label htmlFor="coupon-code" className="font-semibold">
        {t('label')}
      </label>
      <div className="flex gap-2">
        <Input
          id="coupon-code"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder={t('placeholder')}
          autoComplete="off"
          autoCapitalize="characters"
          maxLength={40}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'coupon-error' : undefined}
          className="data"
        />
        <Button type="submit" variant="secondary" disabled={pending || code.trim().length < 2}>
          {t('apply')}
        </Button>
      </div>
      {error ? (
        <p id="coupon-error" role="alert" className="text-sm text-ember">
          {error}
        </p>
      ) : null}
    </form>
  );
}
