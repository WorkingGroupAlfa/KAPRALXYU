import * as React from 'react';
import { cn } from '@/lib/cn';
import type { ThermalMode } from '@/lib/catalog/products';

/**
 * The signature element: one axis from cooling (frost) to heating (ember).
 * Three uses, one visual language:
 *  - <TempAxisMarker>  thin strip on product cards: which mode(s) the unit covers
 *  - <TempAxisRange>   product page: operating outdoor-temperature range on the axis
 *  - <TempAxisTrack>   home: the horizontal track categories are laid out along
 * No decoration elsewhere: if the axis says nothing on a screen, it is not there.
 */

export function TempAxisMarker({
  mode,
  className,
}: {
  mode: ThermalMode | null;
  className?: string;
}) {
  if (!mode) return null;
  const spans: Record<ThermalMode, string> = {
    cooling: 'left-0 w-1/2 bg-frost',
    heating: 'right-0 w-1/2 bg-ember',
    both: 'left-0 w-full temp-axis',
  };
  return (
    <div className={cn('relative h-[3px] w-full bg-surface', className)} aria-hidden="true">
      <span className={cn('absolute top-0 h-full', spans[mode])} />
    </div>
  );
}

export function TempAxisRange({
  minC,
  maxC,
  scaleMin = -30,
  scaleMax = 50,
  labels,
  className,
}: {
  minC: number;
  maxC: number;
  scaleMin?: number;
  scaleMax?: number;
  labels: { title: string; cooling: string; heating: string; range: string };
  className?: string;
}) {
  const pct = (v: number) => ((v - scaleMin) / (scaleMax - scaleMin)) * 100;
  const left = Math.max(0, pct(minC));
  const right = Math.min(100, pct(maxC));
  const ticks = [-30, -20, -10, 0, 10, 20, 30, 40, 50].filter(
    (t) => t >= scaleMin && t <= scaleMax,
  );
  return (
    <figure className={cn('w-full', className)}>
      <figcaption className="mb-3 flex items-baseline justify-between gap-4">
        <span className="font-semibold">{labels.title}</span>
        <span className="data text-sm text-steel">{labels.range}</span>
      </figcaption>
      <div className="relative h-8" role="img" aria-label={`${labels.title}: ${labels.range}`}>
        <div className="absolute inset-x-0 top-3 h-[2px] bg-border-strong" />
        <div
          className="temp-axis absolute top-2 h-4 rounded"
          style={{ left: `${left}%`, width: `${right - left}%` }}
        />
        {ticks.map((t) => (
          <span
            key={t}
            className="data absolute top-6 -translate-x-1/2 text-xs text-steel"
            style={{ left: `${pct(t)}%` }}
            aria-hidden="true"
          >
            {t > 0 ? `+${t}` : t}
          </span>
        ))}
      </div>
      <div className="mt-6 flex justify-between">
        <span className="eyebrow first-letter:uppercase">{labels.cooling}</span>
        <span className="eyebrow first-letter:uppercase">{labels.heating}</span>
      </div>
    </figure>
  );
}

/** Horizontal track for the home page category axis; children are positioned by `position` (-100..100). */
export function TempAxisTrack({
  labels,
  children,
  className,
}: {
  labels: { cooling: string; heating: string; axis: string };
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('relative', className)} role="group" aria-label={labels.axis}>
      <div className="mb-3 flex justify-between">
        <span className="eyebrow first-letter:uppercase">{labels.cooling}</span>
        <span className="eyebrow first-letter:uppercase">{labels.heating}</span>
      </div>
      <div className="temp-axis h-[3px] w-full rounded" aria-hidden="true" />
      {children}
    </div>
  );
}
