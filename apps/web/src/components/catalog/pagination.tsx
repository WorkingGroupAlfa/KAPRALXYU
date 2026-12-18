import { FastLink } from '@/components/ui/fast-link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/cn';

/** Server-rendered pagination with plain links; the current page has rel=canonical to itself. */
export function Pagination({
  page,
  pageCount,
  hrefFor,
}: {
  page: number;
  pageCount: number;
  hrefFor: (page: number) => string;
}) {
  const t = useTranslations('catalog.pagination');
  if (pageCount <= 1) return null;
  const pages = new Set<number>([1, pageCount, page, page - 1, page + 1]);
  const list = [...pages].filter((p) => p >= 1 && p <= pageCount).sort((a, b) => a - b);
  const items: Array<number | 'gap'> = [];
  list.forEach((p, i) => {
    const prev = list[i - 1];
    if (prev !== undefined && p - prev > 1) items.push('gap');
    items.push(p);
  });
  const linkClass =
    'inline-flex h-10 min-w-10 items-center justify-center rounded border px-3 text-sm font-semibold no-underline';
  return (
    <nav aria-label={t('label')} className="mt-10 flex items-center justify-center gap-1">
      {page > 1 ? (
        <FastLink
          href={hrefFor(page - 1)}
          rel="prev"
          className={cn(linkClass, 'border-border-strong bg-paper press-box')}
          aria-label={t('previous')}
        >
          <ChevronLeft className="size-4" aria-hidden="true" strokeWidth={1.5} />
        </FastLink>
      ) : null}
      {items.map((item, i) =>
        item === 'gap' ? (
          <span key={`gap-${i}`} className="px-1 text-steel" aria-hidden="true">
            …
          </span>
        ) : (
          <FastLink
            key={item}
            href={hrefFor(item)}
            aria-current={item === page ? 'page' : undefined}
            className={cn(
              linkClass,
              item === page
                ? 'border-ink bg-ink text-paper'
                : 'border-border-strong bg-paper press-box',
            )}
          >
            {item}
          </FastLink>
        ),
      )}
      {page < pageCount ? (
        <FastLink
          href={hrefFor(page + 1)}
          rel="next"
          className={cn(linkClass, 'border-border-strong bg-paper press-box')}
          aria-label={t('next')}
        >
          <ChevronRight className="size-4" aria-hidden="true" strokeWidth={1.5} />
        </FastLink>
      ) : null}
    </nav>
  );
}
