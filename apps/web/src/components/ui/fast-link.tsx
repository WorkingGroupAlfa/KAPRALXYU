'use client';

import * as React from 'react';
import Link, { useLinkStatus } from 'next/link';

let waiting = 0;

/** Thin progress line at the top of the window (globals.css) while a page is on its way. */
export function usePendingBar(pending: boolean): void {
  React.useEffect(() => {
    if (!pending) return;
    waiting += 1;
    document.documentElement.dataset.loading = '';
    return () => {
      waiting -= 1;
      if (waiting === 0) delete document.documentElement.dataset.loading;
    };
  }, [pending]);
}

/** Put inside a link: shows the progress line while the page behind that link is on its way. */
export function Pending() {
  usePendingBar(useLinkStatus().pending);
  return null;
}

/**
 * Link to a page of this site, for hrefs that already carry the language prefix. The next page opens
 * without a full reload and is fetched before the click: with `eager` as soon as the link is on
 * screen (a handful of main links), otherwise when a pointer, a finger or the focus reaches it (long
 * lists, where fetching everything would waste the visitor's data).
 */
export function FastLink({
  eager = false,
  children,
  ...rest
}: Omit<React.ComponentProps<typeof Link>, 'prefetch'> & { eager?: boolean }) {
  const [near, setNear] = React.useState(false);
  const wake = () => setNear(true);
  return (
    <Link
      {...rest}
      prefetch={eager || near}
      onPointerEnter={wake}
      onTouchStart={wake}
      onFocus={wake}
    >
      {children}
      <Pending />
    </Link>
  );
}
