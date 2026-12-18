import { FastLink } from '@/components/ui/fast-link';
import { getTranslations } from 'next-intl/server';
import { ArrowRight } from 'lucide-react';
import type { PageSummaryDto } from '@/lib/content/pages';

/**
 * "Súvisiace návody" block — internal linking from categories and products to guides.
 * Server component; renders nothing when there are no guides for the context.
 */
export async function RelatedGuides({
  guides,
  className,
}: {
  guides: PageSummaryDto[];
  className?: string;
}) {
  if (guides.length === 0) return null;
  const t = await getTranslations('guides');
  return (
    <section className={className} aria-labelledby="related-guides-title">
      <h2 id="related-guides-title">{t('related')}</h2>
      <ul className="mt-6 grid gap-4 md:grid-cols-3">
        {guides.map((g) => (
          <li key={g.id}>
            <FastLink
              href={g.href}
              className="group flex h-full flex-col rounded border border-border bg-paper p-5 card-lift no-underline"
            >
              <span className="title-fill font-display text-lg font-semibold leading-snug">
                {g.title}
              </span>
              {g.excerpt ? <span className="mt-2 text-sm text-steel">{g.excerpt}</span> : null}
              <span className="title-fill mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold">
                {t('read')} <ArrowRight className="size-4" aria-hidden="true" strokeWidth={1.5} />
              </span>
            </FastLink>
          </li>
        ))}
      </ul>
    </section>
  );
}
