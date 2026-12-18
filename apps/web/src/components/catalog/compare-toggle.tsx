import { GitCompareArrows } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/cn';

/**
 * Server-rendered compare toggle. Zero per-card JavaScript: the single <CompareBar/> island
 * (mounted in the layout) delegates clicks on [data-compare-id] and keeps aria-pressed/labels
 * in sync with the localStorage list. Without JS the button is inert but harmless.
 */
export function CompareToggle({
  productId,
  className,
  size = 'sm',
  iconOnly = false,
}: {
  productId: string;
  className?: string;
  size?: 'sm' | 'md';
  /** Square icon button; the label stays for screen readers and the tooltip. */
  iconOnly?: boolean;
}) {
  const t = useTranslations('compare');
  return (
    <button
      type="button"
      data-compare-id={productId}
      data-label-add={t('add')}
      data-label-in={t('inList')}
      aria-pressed="false"
      className={cn(
        'inline-flex items-center gap-1.5 rounded border border-border-strong bg-paper px-2 font-semibold text-ink transition-colors hover:border-ink',
        'aria-pressed:border-frost aria-pressed:bg-frost-tint aria-pressed:text-frost-strong',
        size === 'sm' ? 'h-9 text-sm' : 'h-12 px-4 text-base',
        iconOnly && 'w-9 justify-center px-0',
        className,
      )}
      title={iconOnly ? t('add') : undefined}
    >
      <GitCompareArrows className="size-4" aria-hidden="true" strokeWidth={1.5} />
      <span data-compare-label className={iconOnly ? 'sr-only' : undefined}>
        {t('add')}
      </span>
    </button>
  );
}
