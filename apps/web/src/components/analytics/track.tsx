'use client';

import * as React from 'react';
import { useConsent } from '@/components/consent/consent-provider';
import type { EcommerceEvent, EcommercePayload } from '@/lib/analytics/events';

/**
 * Consent-gated analytics. Events are pushed to `window.dataLayer` (GTM / GA4 e-commerce format)
 * ONLY when the visitor has granted ANALYTICS or MARKETING; otherwise they are dropped — nothing is
 * queued, nothing leaves the browser. Google Consent Mode v2 additionally keeps GA/Ads storage
 * denied, so even a misconfigured container cannot set cookies.
 */
declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

export function useTrack(): (event: EcommerceEvent, payload: EcommercePayload) => void {
  const { choices } = useConsent();
  const allowed = Boolean(choices?.ANALYTICS || choices?.MARKETING);
  return React.useCallback(
    (event, payload) => {
      if (!allowed || typeof window === 'undefined') return;
      window.dataLayer = window.dataLayer ?? [];
      window.dataLayer.push({ ecommerce: null }); // clear the previous ecommerce object (GA4 recommendation)
      window.dataLayer.push({ event, ecommerce: payload });
    },
    [allowed],
  );
}

/**
 * Fires one event when mounted (page-level events: view_item, begin_checkout, purchase).
 * `once` de-duplicates across reloads via sessionStorage (e.g. `purchase:26-000012`).
 * Waits for a consent decision: if consent arrives later on the same page, the event still fires once.
 */
export function TrackEvent({
  event,
  payload,
  once,
}: {
  event: EcommerceEvent;
  payload: EcommercePayload;
  once?: string;
}) {
  const track = useTrack();
  const { choices } = useConsent();
  const fired = React.useRef(false);
  React.useEffect(() => {
    if (fired.current) return;
    if (!(choices?.ANALYTICS || choices?.MARKETING)) return;
    if (once) {
      const key = `karpan.tracked.${once}`;
      if (sessionStorage.getItem(key)) {
        fired.current = true;
        return;
      }
      sessionStorage.setItem(key, '1');
    }
    fired.current = true;
    track(event, payload);
  }, [choices, event, payload, once, track]);
  return null;
}
