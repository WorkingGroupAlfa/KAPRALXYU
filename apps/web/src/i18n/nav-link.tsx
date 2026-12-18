'use client';

import * as React from 'react';
import { createNavigation } from 'next-intl/navigation';
import { Pending } from '@/components/ui/fast-link';
import { routing } from './routing';

const { Link: BaseLink } = createNavigation(routing);

/**
 * Localised link that loads its page ahead only when a pointer, a finger or the focus reaches it.
 * The header, the bottom bar and the footer are on every page: fetching all their targets at once
 * would take the connection away from the page the visitor is really after.
 */
export function NavLink({ children, ...props }: React.ComponentProps<typeof BaseLink>) {
  const [near, setNear] = React.useState(false);
  const wake = () => setNear(true);
  return (
    <BaseLink prefetch={near} onPointerEnter={wake} onTouchStart={wake} onFocus={wake} {...props}>
      {children}
      <Pending />
    </BaseLink>
  );
}
