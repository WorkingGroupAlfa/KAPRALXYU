import * as React from 'react';
import { cn } from '@/lib/cn';

export type BadgeVariant =
  'neutral' | 'frost' | 'ember' | 'success' | 'error' | 'warning' | 'outline';

const variants: Record<BadgeVariant, string> = {
  neutral: 'bg-surface text-ink border-transparent',
  frost: 'bg-frost-tint text-frost-strong border-transparent',
  ember: 'bg-ember-tint text-ember-strong border-transparent',
  success: 'bg-success-tint text-success border-transparent',
  error: 'bg-error-tint text-error border-transparent',
  warning: 'bg-warning-tint text-warning border-transparent',
  outline: 'bg-transparent text-ink border-border-strong',
};

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  /** Mono font for technical values (kW, dB, class). */
  data?: boolean;
}

export function Badge({ variant = 'neutral', data, className, ...rest }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex h-7 items-center gap-1 rounded border px-2 text-sm font-semibold leading-none',
        data && 'data font-medium',
        variants[variant],
        className,
      )}
      {...rest}
    />
  );
}
