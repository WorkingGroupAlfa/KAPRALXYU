import { useTranslations } from 'next-intl';
import { cn } from '@/lib/cn';
import type { StockDto } from '@/lib/catalog/products';

/** Availability with a real number and delivery time; colour is never the only signal. */
export function StockStatus({
  stock,
  size = 'md',
  className,
}: {
  stock: StockDto;
  size?: 'sm' | 'md';
  className?: string;
}) {
  const t = useTranslations('stock');
  const dot = 'inline-block size-2 rounded-full shrink-0';
  const text = size === 'sm' ? 'text-sm' : 'text-base';
  if (stock.status === 'in_stock') {
    return (
      <p className={cn('flex flex-col', text, className)}>
        <span className="flex items-center gap-2 font-semibold text-success">
          <span className={cn(dot, 'bg-success')} aria-hidden="true" />
          {t('inStock', { count: stock.available })}
        </span>
        <span className="text-steel">{t('delivery', { min: 2, max: 4 })}</span>
      </p>
    );
  }
  if (stock.status === 'backorder' || stock.status === 'service') {
    const min = stock.leadTimeDays;
    const max = stock.leadTimeDays + 4;
    return (
      <p className={cn('flex items-center gap-2 text-steel', text, className)}>
        <span className={cn(dot, 'bg-steel')} aria-hidden="true" />
        {stock.status === 'service' ? t('service', { min, max }) : t('backorder', { min, max })}
      </p>
    );
  }
  return (
    <p className={cn('flex items-center gap-2 font-semibold text-steel', text, className)}>
      <span className={cn(dot, 'border border-steel bg-transparent')} aria-hidden="true" />
      {t('soldOut')}
    </p>
  );
}
