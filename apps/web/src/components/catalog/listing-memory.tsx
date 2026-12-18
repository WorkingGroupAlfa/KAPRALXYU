'use client';

import * as React from 'react';
import { ArrowLeft } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { FastLink } from '@/components/ui/fast-link';

/**
 * Remembers, for this tab, the last listing with its filters, page and scroll position, so that a
 * visitor who opened a product gets back to the same place and not to page 1 of everything.
 */
interface Listing {
  /** Category address without the query: which link leads back to it. */
  path: string;
  /** The same with filters and page. */
  url: string;
  y: number;
  /** Product opened from it. */
  opened?: string;
  /** Set by a link back; the listing then restores the scroll position once. */
  returning?: boolean;
}

const KEY = 'terra.listing';

function read(): Listing | null {
  try {
    const value = JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as Listing | null;
    return value && typeof value.url === 'string' && value.url.startsWith('/') ? value : null;
  } catch {
    return null;
  }
}

function write(listing: Listing): void {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(listing));
  } catch {
    // Storage is blocked: the links simply lead to the unfiltered category.
  }
}

/** Rendered by the category page. */
export function ListingMemory({ path, url }: { path: string; url: string }) {
  React.useLayoutEffect(() => {
    const last = read();
    const back = last?.url === url && last.returning ? last.y : null;
    write({ path, url, y: back ?? 0 });
    if (back !== null) window.scrollTo({ top: back, behavior: 'instant' });

    const onClick = (event: MouseEvent) => {
      const link =
        event.target instanceof Element
          ? event.target.closest<HTMLAnchorElement>('#main article a[href]')
          : null;
      if (link) write({ path, url, y: window.scrollY, opened: link.pathname });
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [path, url]);
  return null;
}

function markReturn(): void {
  const last = read();
  if (last) write({ ...last, returning: true });
}

/** Link to a category that leads to the remembered filters and page when it was the last listing. */
export function CategoryLink({
  href,
  ...rest
}: { href: string } & Omit<React.ComponentProps<typeof FastLink>, 'href' | 'scroll' | 'onClick'>) {
  const [target, setTarget] = React.useState<string | null>(null);
  React.useLayoutEffect(() => {
    const last = read();
    setTarget(last?.path === href && last.opened ? last.url : null);
  }, [href]);
  return (
    <FastLink
      href={target ?? href}
      {...(target ? { scroll: false, onClick: markReturn } : {})}
      {...rest}
    />
  );
}

/** "Back to the list" on a product that was opened from a listing; nothing otherwise. */
export function BackToListing({ path }: { path: string }) {
  const t = useTranslations('catalog');
  const [url, setUrl] = React.useState<string | null>(null);
  React.useLayoutEffect(() => {
    const last = read();
    setUrl(last?.opened === path ? last.url : null);
  }, [path]);
  if (!url) return null;
  return (
    <FastLink
      eager
      href={url}
      scroll={false}
      onClick={markReturn}
      className="link-fill mb-3 inline-flex min-h-10 items-center gap-2 font-semibold no-underline"
    >
      <ArrowLeft className="size-4" aria-hidden="true" strokeWidth={1.5} />
      {t('backToList')}
    </FastLink>
  );
}
