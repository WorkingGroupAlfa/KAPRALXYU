'use client';

import * as React from 'react';
import type { Locale } from '@/i18n/routing';

/**
 * Pages whose slug differs per locale (category, product, guide) publish their translated
 * paths here so the language switcher can keep the user on the same entity.
 * Absent (null) means "static route": next-intl derives the target path itself.
 */
export type AlternateLinks = Partial<Record<Locale, string>>;

/**
 * A module store rather than a context: the header and the device-language redirect are rendered by the
 * layout, i.e. above the page that knows the paths, where a context provided by the page cannot
 * reach them. Written from an effect only, so nothing leaks between requests on the server.
 */
let current: AlternateLinks | null = null;
const listeners = new Set<() => void>();

/** Latest paths, for event handlers and effects; components that render them use the hook. */
export function getAlternateLinks(): AlternateLinks | null {
  return current;
}

function publish(links: AlternateLinks | null): void {
  current = links;
  listeners.forEach((notify) => notify());
}

function subscribe(notify: () => void): () => void {
  listeners.add(notify);
  return () => listeners.delete(notify);
}

export function AlternateLinksProvider({
  links,
  children,
}: {
  links: AlternateLinks;
  children: React.ReactNode;
}) {
  // Layout effect: published before any passive effect of the same commit (prefetching) reads it.
  React.useLayoutEffect(() => {
    publish(links);
    return () => {
      if (current === links) publish(null);
    };
  }, [links]);
  return children;
}

export function useAlternateLinks(): AlternateLinks | null {
  return React.useSyncExternalStore(subscribe, getAlternateLinks, () => null);
}
