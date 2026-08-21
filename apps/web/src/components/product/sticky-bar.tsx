'use client';

import * as React from 'react';
import { useFormatter, useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { addToCart } from '@/lib/cart/actions';
import { Button } from '@/components/ui/button';

/**
 * Mobile sticky purchase bar: appears once the main CTA (#buy-cta) scrolls out of view.
 * Height ≤ 72px, the one project shadow, price + availability + add to cart.
 */
export function StickyBar({
  variantId,
  priceCents,
  available,
  stockLabel,
}: {
  variantId: string;
  priceCents: number;
  available: boolean;
  stockLabel: string;
}) {
  const t = useTranslations();
  const format = useFormatter();
  const [visible, setVisible] = React.useState(false);
  const [pending, startTransition] = React.useTransition();

  React.useEffect(() => {
    const target = document.getElementById('buy-cta');
    if (!target) return;
    const observer = new IntersectionObserver(
      ([entry]) =>
        setVisible(entry ? !entry.isIntersecting && entry.boundingClientRect.top < 0 : false),
      { threshold: 0 },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  if (!visible || !available) return null;

  return (
    <div
      className="fixed inset-x-0 bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-30 border-t border-border bg-paper shadow-raised md:hidden"
      role="region"
      aria-label={t('product.stickyBar')}
    >
      <div className="flex h-[68px] items-center gap-3 px-4">
        <div className="min-w-0 flex-1">
          <p className="font-display text-lg font-semibold leading-tight tabular-nums">
            {format.number(priceCents / 100, 'currency')}
          </p>
          <p className="truncate text-xs text-steel">{stockLabel}</p>
        </div>
        <Button
          size="md"
          loading={pending}
          onClick={() =>
            startTransition(async () => {
              const r = await addToCart({ variantId, quantity: 1 });
              if (r.ok) window.dispatchEvent(new Event('karpan:cart'));
              toast(r.ok ? t('cart.added') : t('cart.errors.generic'));
            })
          }
        >
          {t('product.addToCart')}
        </Button>
      </div>
    </div>
  );
}
