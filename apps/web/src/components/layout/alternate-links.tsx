'use client';

import * as React from 'react';
import type { Locale } from '@/i18n/routing';

/**
 * Pages whose slug differs per locale (category, product, guide) publish their translated
 * paths here so the language switcher can keep the user on the same entity.
 * Absent (null) means "static route": next-intl derives the target path itself.
 */
export type AlternateLinks = Partial<Record<Locale, string>>;

const AlternateLinksContext = React.createContext<AlternateLinks | null>(null);

export function AlternateLinksProvider({
  links,
  children,
}: {
  links: AlternateLinks;
  children: React.ReactNode;
}) {
  return <AlternateLinksContext.Provider value={links}>{children}</AlternateLinksContext.Provider>;
}

export function useAlternateLinks(): AlternateLinks | null {
  return React.useContext(AlternateLinksContext);
}
