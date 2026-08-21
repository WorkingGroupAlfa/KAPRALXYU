'use client';

import dynamic from 'next/dynamic';
import type { LocaleBannerMessages } from './locale-suggest-banner';
import type { Locale } from '@/i18n/routing';

/**
 * Client-only islands that are not part of the first paint (toasts, compare bar, locale
 * suggestion). Loaded after hydration in their own chunks so they stay off the critical path
 * (perf budget: LCP < 2 s on 4G); nothing here is server-rendered anyway.
 */
const Toaster = dynamic(() => import('sonner').then((m) => m.Toaster), { ssr: false });
const CompareBar = dynamic(() => import('@/components/catalog/compare').then((m) => m.CompareBar), {
  ssr: false,
});
const LocaleSuggestBanner = dynamic(
  () => import('./locale-suggest-banner').then((m) => m.LocaleSuggestBanner),
  { ssr: false },
);

export function DeferredIslands({
  bannerMessages,
  languageNames,
}: {
  bannerMessages: LocaleBannerMessages;
  languageNames: Record<Locale, string>;
}) {
  return (
    <>
      <LocaleSuggestBanner messages={bannerMessages} languageNames={languageNames} />
      <CompareBar />
      <Toaster
        position="bottom-center"
        richColors={false}
        toastOptions={{ className: 'font-body' }}
      />
    </>
  );
}
