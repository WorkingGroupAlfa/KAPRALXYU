'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Button, ButtonLink } from '@/components/ui/button';

/**
 * Locale-level error boundary (500). Shows a calm, translated message with retry and a way home,
 * and reports the error digest to /api/log so it lands in the server logs. Never shows stack traces.
 */
export default function LocaleError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations('errorPage');
  React.useEffect(() => {
    void fetch('/api/log', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        digest: error.digest,
        message: error.message.slice(0, 500),
        url: location.href,
        userAgent: navigator.userAgent.slice(0, 300),
      }),
      keepalive: true,
    }).catch(() => undefined);
  }, [error]);
  return (
    <section className="container-content section-gap" aria-labelledby="error-title">
      <p className="eyebrow">500</p>
      <h1 id="error-title" className="mt-3">
        {t('title')}
      </h1>
      <p className="mt-4 max-w-[34rem] text-steel">{t('body')}</p>
      {error.digest ? (
        <p className="mt-2 text-sm text-steel">
          {t('reference')}: <span className="data">{error.digest}</span>
        </p>
      ) : null}
      <div className="mt-8 flex flex-wrap gap-3">
        <Button onClick={reset}>{t('retry')}</Button>
        <ButtonLink href="/" variant="secondary">
          {t('home')}
        </ButtonLink>
      </div>
    </section>
  );
}
