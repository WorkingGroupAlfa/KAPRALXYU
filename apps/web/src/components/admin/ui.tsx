import { ChevronLeft, ChevronRight, ArrowDown, ArrowUp } from 'lucide-react';
import Link from 'next/link';
import type { OrderStatus } from '@karpan/db';
import { cn } from '@/lib/cn';
import { Badge, type BadgeVariant } from '@/components/ui/badge';
import { LOCALES, type AppLocale } from '@karpan/shared';

/** Small server-side building blocks shared by admin screens. */

export function PageHeader({
  title,
  description,
  actions,
  eyebrow,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  eyebrow?: string;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
        <h1 className="break-words text-2xl md:text-3xl">{title}</h1>
        {description ? <p className="mt-1 max-w-[60ch] text-sm text-steel">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export function Card({
  title,
  children,
  className,
  actions,
}: {
  title?: string;
  children: React.ReactNode;
  className?: string;
  actions?: React.ReactNode;
}) {
  return (
    <section
      className={cn('min-w-0 rounded border border-border bg-paper', className)}
      aria-label={title}
    >
      {title ? (
        <header className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
          <h2 className="text-base font-semibold">{title}</h2>
          {actions}
        </header>
      ) : null}
      <div className="min-w-0 p-4">{children}</div>
    </section>
  );
}

export function StatTile({
  label,
  value,
  hint,
  href,
  tone,
}: {
  label: string;
  value: string;
  hint?: string;
  href?: string;
  tone?: 'frost' | 'ember' | 'neutral';
}) {
  const body = (
    <>
      <p className="text-sm text-steel">{label}</p>
      <p
        className={cn(
          'mt-1 font-display text-3xl font-semibold tabular-nums',
          tone === 'ember' && 'text-ember-strong',
          tone === 'frost' && 'text-frost-strong',
        )}
      >
        {value}
      </p>
      {hint ? <p className="mt-1 text-xs text-steel">{hint}</p> : null}
    </>
  );
  return href ? (
    <Link
      href={href}
      className="block rounded border border-border bg-paper p-4 no-underline transition-colors hover:border-ink"
    >
      {body}
    </Link>
  ) : (
    <div className="rounded border border-border bg-paper p-4">{body}</div>
  );
}

const ORDER_STATUS_META: Record<OrderStatus, { label: string; variant: BadgeVariant }> = {
  PENDING: { label: 'Ожидает', variant: 'neutral' },
  AWAITING_PAYMENT: { label: 'Ожидает оплаты', variant: 'warning' },
  PAID: { label: 'Оплачен', variant: 'success' },
  PROCESSING: { label: 'В обработке', variant: 'frost' },
  READY: { label: 'Готов', variant: 'frost' },
  SHIPPED: { label: 'Отправлен', variant: 'frost' },
  DELIVERED: { label: 'Доставлен', variant: 'success' },
  CANCELLED: { label: 'Отменён', variant: 'error' },
  REFUNDED: { label: 'Возвращён', variant: 'error' },
};

export function orderStatusLabel(status: OrderStatus): string {
  return ORDER_STATUS_META[status].label;
}

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const meta = ORDER_STATUS_META[status];
  return <Badge variant={meta.variant}>{meta.label}</Badge>;
}

/** SK ✓ EN ✓ DE ✗ UK ✗ style completeness indicator. */
export function TranslationDots({ done }: { done: Record<AppLocale, boolean> }) {
  return (
    <span
      className="data inline-flex gap-1.5 text-xs"
      aria-label={`Переводы: ${LOCALES.map((l) => `${l.toUpperCase()} ${done[l] ? 'да' : 'нет'}`).join(', ')}`}
    >
      {LOCALES.map((l) => (
        <span
          key={l}
          className={cn(
            'rounded px-1',
            done[l] ? 'bg-success-tint text-success' : 'bg-error-tint text-error',
          )}
        >
          {l.toUpperCase()}
        </span>
      ))}
    </span>
  );
}

/** Table pagination with URL state (page param). */
export function TablePagination({
  page,
  pageCount,
  total,
  buildHref,
}: {
  page: number;
  pageCount: number;
  total: number;
  buildHref: (page: number) => string;
}) {
  if (pageCount <= 1) return <p className="mt-3 text-sm text-steel">{total} записей</p>;
  const cls =
    'inline-flex h-9 min-w-9 items-center justify-center rounded border border-border-strong px-2 text-sm no-underline hover:border-ink aria-disabled:opacity-40';
  return (
    <nav className="mt-3 flex items-center gap-2 text-sm" aria-label="Пагинация">
      <span className="text-steel">
        {total} записей · страница {page} из {pageCount}
      </span>
      <span className="ml-auto flex gap-1">
        {page > 1 ? (
          <Link href={buildHref(page - 1)} className={cls} aria-label="Предыдущая страница">
            <ChevronLeft className="size-4" aria-hidden="true" strokeWidth={1.5} />
          </Link>
        ) : null}
        {page < pageCount ? (
          <Link href={buildHref(page + 1)} className={cls} aria-label="Следующая страница">
            <ChevronRight className="size-4" aria-hidden="true" strokeWidth={1.5} />
          </Link>
        ) : null}
      </span>
    </nav>
  );
}

/** Sortable column header link. */
export function SortHeader({
  label,
  field,
  current,
  buildHref,
}: {
  label: string;
  field: string;
  current: { field: string; dir: 'asc' | 'desc' };
  buildHref: (field: string, dir: 'asc' | 'desc') => string;
}) {
  const active = current.field === field;
  const nextDir = active && current.dir === 'asc' ? 'desc' : 'asc';
  return (
    <Link
      href={buildHref(field, nextDir)}
      className="inline-flex min-h-6 items-center gap-1 no-underline hover:underline"
      aria-sort={active ? (current.dir === 'asc' ? 'ascending' : 'descending') : undefined}
    >
      {label}
      {active ? (
        current.dir === 'asc' ? (
          <ArrowUp className="size-3.5" aria-hidden="true" />
        ) : (
          <ArrowDown className="size-3.5" aria-hidden="true" />
        )
      ) : null}
    </Link>
  );
}

export function EmptyState({
  title,
  body,
  action,
}: {
  title: string;
  body?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="rounded border border-dashed border-border-strong p-8 text-center">
      <p className="font-semibold">{title}</p>
      {body ? <p className="mt-1 text-sm text-steel">{body}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
