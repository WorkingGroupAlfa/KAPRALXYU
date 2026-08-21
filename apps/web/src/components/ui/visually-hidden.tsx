import * as React from 'react';

/** Text for assistive technology only. */
export function VisuallyHidden({
  children,
  as: Tag = 'span',
}: {
  children: React.ReactNode;
  as?: 'span' | 'div';
}) {
  return <Tag className="sr-only">{children}</Tag>;
}
