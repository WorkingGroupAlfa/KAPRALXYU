'use client';

import * as React from 'react';
import Link from 'next/link';

/**
 * Last-resort boundary when a root layout itself throws (no i18n, no fonts available here).
 * Slovak first (default locale), English second — both static so this file has no dependencies.
 */
export default function GlobalError({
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
    <html lang="sk">
      <body
        style={{
          fontFamily: 'system-ui, sans-serif',
          color: '#14181D',
          background: '#fff',
          margin: 0,
        }}
      >
        <main style={{ maxWidth: 640, margin: '0 auto', padding: '64px 24px' }}>
          <p
            style={{
              fontFamily: 'ui-monospace, monospace',
              fontSize: 12,
              letterSpacing: 2,
              color: '#5B6672',
            }}
          >
            500
          </p>
          <h1 style={{ fontSize: 32, lineHeight: 1.15, margin: '12px 0 0' }}>Niečo sa pokazilo</h1>
          <p style={{ color: '#5B6672', marginTop: 16 }}>
            Chybu sme zaznamenali. Skúste stránku načítať znova; ak problém pretrváva, napíšte nám a
            uveďte kód chyby.
            <br />
            <span lang="en">
              Something went wrong. We have logged the error — please try again.
            </span>
          </p>
          {error.digest ? (
            <p style={{ fontFamily: 'ui-monospace, monospace', fontSize: 13, color: '#5B6672' }}>
              Kód: {error.digest}
            </p>
          ) : null}
          <p style={{ marginTop: 32, display: 'flex', gap: 12 }}>
            <button
              type="button"
              onClick={reset}
              style={{
                background: '#1F6FEB',
                color: '#fff',
                border: 0,
                borderRadius: 4,
                padding: '12px 20px',
                fontSize: 16,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Skúsiť znova
            </button>
            <Link
              href="/"
              style={{
                color: '#14181D',
                padding: '12px 20px',
                border: '1px solid #C8CED4',
                borderRadius: 4,
                textDecoration: 'none',
                fontWeight: 600,
              }}
            >
              Na hlavnú stránku
            </Link>
          </p>
        </main>
      </body>
    </html>
  );
}
