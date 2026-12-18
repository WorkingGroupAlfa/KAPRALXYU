import { CategoryLink } from '@/components/catalog/listing-memory';
import { ChevronRight } from 'lucide-react';
import { useTranslations } from 'next-intl';

export interface Crumb {
  name: string;
  href: string;
}

/** Visible breadcrumb trail (last item is the current page, not a link). Pair with breadcrumbJsonLd. */
export function Breadcrumbs({ items }: { items: Crumb[] }) {
  const t = useTranslations('common');
  return (
    <nav aria-label={t('breadcrumbs')} className="text-sm text-steel">
      <ol className="flex flex-wrap items-center gap-1">
        {items.map((item, index) => {
          const last = index === items.length - 1;
          return (
            <li key={item.href} className="flex items-center gap-1">
              {last ? (
                <span aria-current="page" className="text-ink">
                  {item.name}
                </span>
              ) : (
                <CategoryLink
                  href={item.href}
                  className="inline-flex min-h-6 items-center no-underline link-fill"
                >
                  {item.name}
                </CategoryLink>
              )}
              {!last ? (
                <ChevronRight className="size-4" aria-hidden="true" strokeWidth={1.5} />
              ) : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
