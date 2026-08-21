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
            <a
              href={g.href}
              className="group flex h-full flex-col rounded border border-border p-5 no-underline transition-colors hover:border-ink"
            >
              <span className="eyebrow">{t('eyebrow')}</span>
              <span className="mt-2 font-display text-lg font-semibold leading-snug group-hover:underline">
                {g.title}
              </span>
              {g.excerpt ? <span className="mt-2 text-sm text-steel">{g.excerpt}</span> : null}
              <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold">
                {t('read')} <ArrowRight className="size-4" aria-hidden="true" strokeWidth={1.5} />
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
