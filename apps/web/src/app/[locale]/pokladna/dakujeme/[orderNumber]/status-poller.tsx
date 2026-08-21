'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';

/**
 * Polls /api/orders/:number/status every 3 s (max ~3 min) until the webhook has settled the
 * payment, then refreshes the server-rendered page. Never trusts the redirect_status alone.
 */
export function StatusPoller({ orderNumber, token }: { orderNumber: string; token: string }) {
  const t = useTranslations('thankYou');
  const router = useRouter();
  const [state, setState] = React.useState<'checking' | 'failed' | 'timeout'>('checking');

  React.useEffect(() => {
    let attempts = 0;
    let cancelled = false;
    const tick = async () => {
      attempts += 1;
      try {
        const res = await fetch(
          `/api/orders/${encodeURIComponent(orderNumber)}/status?t=${encodeURIComponent(token)}`,
          { cache: 'no-store' },
        );
        if (res.ok) {
          const data = (await res.json()) as { status: string; paymentStatus: string | null };
          if (['PAID', 'PROCESSING', 'READY', 'SHIPPED', 'DELIVERED'].includes(data.status)) {
            router.refresh();
            return;
          }
          if (data.paymentStatus === 'FAILED') {
            setState('failed');
            return;
          }
        }
      } catch {
        // network hiccup — retry
      }
      if (cancelled) return;
      if (attempts >= 60) {
        setState('timeout');
        return;
      }
      setTimeout(tick, 3000);
    };
    void tick();
    return () => {
      cancelled = true;
    };
  }, [orderNumber, token, router]);

  return (
    <p
      role="status"
      aria-live="polite"
      className="mt-4 rounded border border-border bg-surface p-4 text-sm"
    >
      {state === 'checking' ? t('polling') : state === 'failed' ? t('failed') : t('timeout')}
    </p>
  );
}
