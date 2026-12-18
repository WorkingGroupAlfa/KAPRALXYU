import * as React from 'react';
import { cn } from '@/lib/cn';

/**
 * Data table primitives. Zero radius, horizontal hairlines only, no zebra.
 * Numeric cells use the data style (equal-width figures) and align right via `numeric`.
 * Wrap in <TableScroll> so wide tables scroll inside their own container.
 */

export function TableScroll({ className, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  // tabIndex makes the scroll area keyboard-scrollable; role/aria-label are supplied by callers
  // when the table needs its own name.
  return (
    <div
      tabIndex={0}
      className={cn(
        'w-full overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-frost',
        className,
      )}
      {...rest}
    />
  );
}

export function Table({ className, ...rest }: React.TableHTMLAttributes<HTMLTableElement>) {
  return <table className={cn('w-full border-collapse text-base', className)} {...rest} />;
}

export function TableCaption({
  className,
  ...rest
}: React.HTMLAttributes<HTMLTableCaptionElement>) {
  return <caption className={cn('mb-2 text-left text-sm text-steel', className)} {...rest} />;
}

export function THead({ className, ...rest }: React.HTMLAttributes<HTMLTableSectionElement>) {
  return <thead className={cn('border-b border-border-strong', className)} {...rest} />;
}

export function TBody({ className, ...rest }: React.HTMLAttributes<HTMLTableSectionElement>) {
  return <tbody className={className} {...rest} />;
}

export function Tr({ className, ...rest }: React.HTMLAttributes<HTMLTableRowElement>) {
  return <tr className={cn('border-b border-border last:border-b-0', className)} {...rest} />;
}

export interface CellProps extends React.TdHTMLAttributes<HTMLTableCellElement> {
  numeric?: boolean;
}

export interface HeaderCellProps extends React.ThHTMLAttributes<HTMLTableCellElement> {
  numeric?: boolean;
  /** Group heading cell spanning the table (e.g. "Výkon", "Hluk"). */
  group?: boolean;
}

export function Th({ className, numeric, group, scope, ...rest }: HeaderCellProps) {
  return (
    <th
      scope={scope ?? (group ? 'colgroup' : 'col')}
      className={cn(
        'px-3 py-2.5 text-left text-sm font-semibold text-steel',
        numeric && 'text-right data',
        group && 'eyebrow bg-surface pt-4',
        className,
      )}
      {...rest}
    />
  );
}

export function Td({ className, numeric, ...rest }: CellProps) {
  return (
    <td
      className={cn(
        'px-3 py-2.5 align-top',
        numeric && 'text-right data whitespace-nowrap',
        className,
      )}
      {...rest}
    />
  );
}

/** Unit suffix inside numeric cells, muted. */
export function Unit({ children }: { children: React.ReactNode }) {
  return <span className="ml-1 text-steel">{children}</span>;
}
