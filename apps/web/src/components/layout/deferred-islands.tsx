'use client';

import dynamic from 'next/dynamic';
import { DeviceLocaleRedirect } from './device-locale-redirect';

/**
 * Client-only islands that are not part of the first paint (toasts, compare bar). Loaded after hydration in their own chunks so they stay off the critical path
 * (perf budget: LCP < 2 s on 4G); nothing here is server-rendered anyway.
 */
const Toaster = dynamic(() => import('sonner').then((m) => m.Toaster), { ssr: false });
const CompareBar = dynamic(() => import('@/components/catalog/compare').then((m) => m.CompareBar), {
  ssr: false,
});

export function DeferredIslands() {
  return (
    <>
      <DeviceLocaleRedirect />
      <CompareBar />
      <Toaster
        position="bottom-center"
        richColors={false}
        toastOptions={{ className: 'font-body' }}
      />
    </>
  );
}
