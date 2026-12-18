'use client';

import * as React from 'react';
import { ShoppingCart, Zap } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { useRouter } from '@/i18n/navigation';
import { addToCart } from '@/lib/cart/actions';
import { toEur } from '@/lib/analytics/events';
import { useTrack } from '@/components/analytics/track';
import { Button } from '@/components/ui/button';

/** Listing-card purchase buttons: "Kúpiť" (add and go to checkout) and an icon-only add to cart. */
export function CardActions({
  item,
}: {
  item: {
    variantId: string;
    sku: string;
    name: string;
    brandName: string | null;
    priceCents: number;
  };
}) {
  const t = useTranslations();
  const router = useRouter();
  const track = useTrack();
  const [pending, startTransition] = React.useTransition();
  const [action, setAction] = React.useState<'buy' | 'cart' | null>(null);

  const add = (kind: 'buy' | 'cart') => {
    setAction(kind);
    startTransition(async () => {
      const result = await addToCart({ variantId: item.variantId, quantity: 1 }).catch(() => ({
        ok: false as const,
        code: 'NETWORK',
      }));
      if (!result.ok) {
        toast(
          t(
            `cart.errors.${result.code === 'INSUFFICIENT_STOCK' ? 'insufficientStock' : 'generic'}`,
          ),
        );
        return;
      }
      window.dispatchEvent(new Event('terra:cart'));
      track('add_to_cart', {
        currency: 'EUR',
        value: toEur(item.priceCents),
        items: [
          {
            item_id: item.sku,
            item_name: item.name,
            item_brand: item.brandName ?? undefined,
            price: toEur(item.priceCents),
            quantity: 1,
          },
        ],
      });
      if (kind === 'buy') {
        router.push('/pokladna');
        return;
      }
      toast(t('cart.added'), {
        action: { label: t('cart.goToCart'), onClick: () => router.push('/kosik') },
      });
    });
  };

  return (
    <div className="relative z-10 flex gap-2">
      <Button
        className="flex-1 px-3!"
        loading={pending && action === 'buy'}
        disabled={pending}
        onClick={() => add('buy')}
        aria-label={`${t('product.buy')}: ${item.name}`}
      >
        {pending && action === 'buy' ? null : (
          <Zap className="size-4" aria-hidden="true" strokeWidth={1.75} />
        )}
        {t('product.buy')}
      </Button>
      <Button
        variant="secondary"
        className="w-12 shrink-0 px-0!"
        loading={pending && action === 'cart'}
        disabled={pending}
        onClick={() => add('cart')}
        aria-label={`${t('product.addToCart')}: ${item.name}`}
        title={t('product.addToCart')}
      >
        {pending && action === 'cart' ? null : (
          <ShoppingCart className="size-5" aria-hidden="true" strokeWidth={1.5} />
        )}
      </Button>
    </div>
  );
}
