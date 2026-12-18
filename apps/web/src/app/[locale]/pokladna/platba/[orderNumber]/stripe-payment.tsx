'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';

/**
 * Stripe Payment Element (card, Apple Pay, Google Pay) rendered inside Stripe's iframe.
 * Stripe.js is loaded from js.stripe.com only on this page — it is required to take the payment
 * and never before the customer reaches this step. Card data never touches our servers.
 */

interface StripeJs {
  elements(options: {
    clientSecret: string;
    locale?: string;
    appearance?: Record<string, unknown>;
  }): StripeElements;
  confirmPayment(options: {
    elements: StripeElements;
    confirmParams: { return_url: string };
  }): Promise<{ error?: { message?: string; type?: string } }>;
}
interface StripeElements {
  create(
    type: 'payment',
    options?: Record<string, unknown>,
  ): {
    mount(selector: string | HTMLElement): void;
    on(event: 'ready' | 'change', cb: (e: { complete?: boolean }) => void): void;
  };
}
declare global {
  interface Window {
    Stripe?: (key: string, options?: { locale?: string }) => StripeJs;
  }
}

const SCRIPT_SRC = 'https://js.stripe.com/v3/';

function loadStripeJs(): Promise<NonNullable<Window['Stripe']>> {
  return new Promise((resolve, reject) => {
    if (window.Stripe) return resolve(window.Stripe);
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${SCRIPT_SRC}"]`);
    const script = existing ?? document.createElement('script');
    if (!existing) {
      script.src = SCRIPT_SRC;
      script.async = true;
      document.head.appendChild(script);
    }
    script.addEventListener('load', () =>
      window.Stripe ? resolve(window.Stripe) : reject(new Error('Stripe.js unavailable')),
    );
    script.addEventListener('error', () => reject(new Error('Stripe.js failed to load')));
  });
}

export function StripePayment({
  publishableKey,
  clientSecret,
  returnUrl,
  locale,
  amountLabel,
}: {
  publishableKey: string;
  clientSecret: string;
  returnUrl: string;
  /** Stripe Elements UI language; `uk` is not supported by Stripe, so it falls back to English. */
  locale: 'sk' | 'en' | 'de';
  amountLabel: string;
}) {
  const t = useTranslations('payment');
  const mountRef = React.useRef<HTMLDivElement>(null);
  const stripeRef = React.useRef<StripeJs | null>(null);
  const elementsRef = React.useRef<StripeElements | null>(null);
  const [ready, setReady] = React.useState(false);
  const [complete, setComplete] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [pending, setPending] = React.useState(false);

  React.useEffect(() => {
    if (!publishableKey) {
      setError(t('notConfigured'));
      return;
    }
    let cancelled = false;
    loadStripeJs()
      .then((Stripe) => {
        if (cancelled || !mountRef.current) return;
        const stripe = Stripe(publishableKey, { locale });
        const elements = stripe.elements({
          clientSecret,
          locale,
          appearance: {
            theme: 'stripe',
            variables: {
              colorPrimary: '#1F6FEB',
              colorText: '#14181D',
              colorDanger: '#B91C1C',
              fontFamily: 'Source Sans 3, system-ui, sans-serif',
              borderRadius: '4px',
              fontSizeBase: '17px',
            },
          },
        });
        const element = elements.create('payment', { layout: 'tabs' });
        element.on('ready', () => setReady(true));
        element.on('change', (e) => setComplete(Boolean(e.complete)));
        element.mount(mountRef.current);
        stripeRef.current = stripe;
        elementsRef.current = elements;
      })
      .catch((e: unknown) => setError(e instanceof Error ? e.message : t('loadError')));
    return () => {
      cancelled = true;
    };
  }, [publishableKey, clientSecret, locale, t]);

  const pay = async () => {
    if (!stripeRef.current || !elementsRef.current) return;
    setPending(true);
    setError(null);
    const { error: err } = await stripeRef.current.confirmPayment({
      elements: elementsRef.current,
      confirmParams: { return_url: returnUrl },
    });
    // On success the browser is redirected to return_url; only errors land here.
    if (err) {
      setError(err.message ?? t('genericError'));
      setPending(false);
    }
  };

  return (
    <div className="rounded border border-border bg-paper p-5">
      <div ref={mountRef} className="min-h-[220px]" aria-busy={!ready} />
      {!ready && !error ? <p className="text-sm text-steel">{t('loading')}</p> : null}
      {error ? (
        <p
          role="alert"
          className="mt-3 rounded border border-error/40 bg-error-tint px-3 py-2 text-sm text-error"
        >
          {error}
        </p>
      ) : null}
      <Button
        size="lg"
        fullWidth
        className="mt-5"
        onClick={pay}
        disabled={!ready || !complete}
        loading={pending}
      >
        {t('pay', { amount: amountLabel })}
      </Button>
      <p className="mt-3 text-xs text-steel">{t('secure')}</p>
    </div>
  );
}
