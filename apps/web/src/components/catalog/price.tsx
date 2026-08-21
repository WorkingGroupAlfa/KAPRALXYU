'use client';

import { useFormatter } from 'next-intl';
import { netFromGross } from '@karpan/shared';
import { cn } from '@/lib/cn';
import { usePriceMode } from './price-mode';

/**
 * Price display. Consumers (default) see the gross price first; in the B2B "bez DPH" mode
 * (see PriceModeProvider) the net price leads and the gross one moves to the second line.
 * Compare-at strike-through and the optional net line follow the same rule.
 */
export function Price({
  cents,
  compareAtCents,
  lowestPrice30dCents,
  vatRateBp,
  showNet = false,
  size = 'md',
  className,
  labels,
}: {
  cents: number;
  compareAtCents?: number | null;
  /** Required by law next to any strike-through: lowest price in the previous 30 days. */
  lowestPrice30dCents?: number | null;
  vatRateBp?: number;
  showNet?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  labels: { withVat: string; withoutVat: string; lowest30d?: string };
}) {
  const format = useFormatter();
  const { mode } = usePriceMode();
  const money = (v: number) => format.number(v / 100, 'currency');
  const sizes = { sm: 'text-base', md: 'text-lg', lg: 'text-2xl', xl: 'text-3xl' } as const;
  const netFirst = mode === 'net' && vatRateBp !== undefined;
  const primary = netFirst ? netFromGross(cents, vatRateBp) : cents;
  const compareAt =
    compareAtCents && compareAtCents > cents
      ? netFirst
        ? netFromGross(compareAtCents, vatRateBp)
        : compareAtCents
      : null;
  return (
    <div className={cn('flex flex-col', className)}>
      <div className="flex flex-wrap items-baseline gap-x-2">
        <span className={cn('font-display font-semibold tabular-nums text-ink', sizes[size])}>
          {money(primary)}
        </span>
        <span className="text-sm text-steel">{netFirst ? labels.withoutVat : labels.withVat}</span>
        {compareAt ? <s className="text-sm text-steel tabular-nums">{money(compareAt)}</s> : null}
      </div>
      {compareAt && lowestPrice30dCents !== null && lowestPrice30dCents !== undefined ? (
        <span className="text-xs text-steel tabular-nums">
          {labels.lowest30d ?? 'Najnižšia cena za 30 dní'}:{' '}
          {money(
            netFirst && vatRateBp !== undefined
              ? netFromGross(lowestPrice30dCents, vatRateBp)
              : lowestPrice30dCents,
          )}
        </span>
      ) : null}
      {netFirst ? (
        <span className="text-sm text-steel tabular-nums">
          {money(cents)} {labels.withVat}
        </span>
      ) : showNet && vatRateBp !== undefined ? (
        <span className="text-sm text-steel tabular-nums">
          {money(netFromGross(cents, vatRateBp))} {labels.withoutVat}
        </span>
      ) : null}
    </div>
  );
}
