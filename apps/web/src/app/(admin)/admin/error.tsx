'use client';

import * as React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

/** Admin error boundary (Slovak-only UI). Reports the digest and offers retry / dashboard. */
export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    void fetch('/api/log', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        digest: error.digest,
        message: error.message.slice(0, 500),
        url: location.href,
      }),
      keepalive: true,
    }).catch(() => undefined);
  }, [error]);
  return (
    <main className="mx-auto max-w-xl px-6 py-16">
      <p className="font-data text-xs uppercase tracking-[0.08em] text-steel">Ошибка 500</p>
      <h1 className="mt-2 font-display text-2xl font-bold">В админке произошла ошибка</h1>
      <p className="mt-3 text-steel">
        Действие не завершилось. Попробуйте снова; если ошибка повторяется, отправьте разработчику код ошибки ниже.
      </p>
      {error.digest ? <p className="data mt-2 text-sm text-steel">Код: {error.digest}</p> : null}
      <div className="mt-6 flex gap-3">
        <Button onClick={reset}>Повторить</Button>
        <Link
          href="/admin"
          className="inline-flex h-12 items-center rounded border border-border-strong px-5 font-semibold no-underline hover:border-ink min-w-0 max-w-full"
        >
          Обзор
        </Link>
      </div>
    </main>
  );
}
