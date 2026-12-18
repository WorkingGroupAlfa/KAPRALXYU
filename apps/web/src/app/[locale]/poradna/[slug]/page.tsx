import { FastLink } from '@/components/ui/fast-link';
import type { Metadata } from 'next';
import { ArrowRight } from 'lucide-react';
import { getFormatter, getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { getPathname } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { categoryHref, getCategoryByKey } from '@/lib/catalog/tree';
import { getAllGuidePaths, getPageBySlug, listGuides } from '@/lib/content/pages';
import { getCategoryHighlights } from '@/lib/catalog/products';
import { ProductCard } from '@/components/catalog/product-card';
import { buildEntityAlternates } from '@/lib/seo/alternates';
import { breadcrumbJsonLd, faqJsonLd } from '@/lib/seo/jsonld';
import { Breadcrumbs } from '@/components/catalog/breadcrumbs';
import { FaqAccordion } from '@/components/catalog/faq-accordion';
import { AlternateLinksProvider } from '@/components/layout/alternate-links';
import { JsonLd } from '@/components/seo/json-ld';

// ISR: segment config must be a literal (Next.js static analysis).
export const revalidate = 3600;

/** Prerender all guides per locale (see the product page for why: middleware rewrite + ISR). */
export async function generateStaticParams(): Promise<Array<{ locale: string; slug: string }>> {
  try {
    const paths = await getAllGuidePaths();
    return paths.flatMap((p) =>
      Object.entries(p.paths).flatMap(([locale, path]) => {
        const slug = path?.split('/').pop();
        return slug ? [{ locale, slug }] : [];
      }),
    );
  } catch {
    return [];
  }
}

type Props = { params: Promise<{ locale: Locale; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const page = await getPageBySlug(slug, locale, 'GUIDE');
  if (!page) return {};
  return {
    title: page.metaTitle ?? page.title,
    description: page.metaDescription ?? page.excerpt ?? undefined,
    alternates: buildEntityAlternates(page.pathsByLocale, locale),
    robots: page.noIndex ? { index: false, follow: true } : { index: true, follow: true },
    openGraph: {
      title: page.metaTitle ?? page.title,
      description: page.metaDescription ?? page.excerpt ?? undefined,
      type: 'article',
      locale,
    },
  };
}

export default async function GuidePage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const page = await getPageBySlug(slug, locale, 'GUIDE');
  if (!page) notFound();
  const t = await getTranslations('guides');
  const tc = await getTranslations('common');
  const format = await getFormatter();
  const related = page.relatedCategoryKey ? await getCategoryByKey(page.relatedCategoryKey) : null;
  const relatedHref = related ? categoryHref(related, locale) : null;
  const products = related ? await getCategoryHighlights(related, locale, 3) : [];
  const others = (await listGuides(locale)).filter((g) => g.id !== page.id).slice(0, 3);
  const crumbs = [
    { name: tc('home'), href: getPathname({ href: '/', locale }) },
    { name: t('title'), href: getPathname({ href: '/poradna', locale }) },
    { name: page.title, href: page.href },
  ];

  return (
    <AlternateLinksProvider links={page.pathsByLocale}>
      <article className="container-content page-gap">
        <JsonLd data={[breadcrumbJsonLd(crumbs), faqJsonLd(page.faq)]} />
        <Breadcrumbs items={crumbs} />
        <div className="mt-4 lg:grid lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-8">
            <header className="max-w-[46rem]">
              <h1 className="lg:text-3xl">{page.title}</h1>
              {page.publishedAt ? (
                <p className="mt-3 text-sm text-steel">
                  <time dateTime={page.publishedAt}>
                    {format.dateTime(new Date(page.publishedAt), 'long')}
                  </time>
                </p>
              ) : null}
            </header>
            <div
              className="mt-6 max-w-[68ch] [&_h2]:mb-3 [&_h2]:mt-10 [&_a]:font-semibold [&_h3]:mb-2 [&_h3]:mt-6 [&_li]:mt-1 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:mt-4 [&_table]:mt-4 [&_ul]:list-disc [&_ul]:pl-6"
              dangerouslySetInnerHTML={{ __html: page.bodyHtml }}
            />
            {page.faq.length ? (
              <div className="mt-12 max-w-[46rem]">
                <FaqAccordion items={page.faq} title={t('faq')} />
              </div>
            ) : null}
          </div>
          {relatedHref && related ? (
            <aside className="mt-10 lg:col-span-4 lg:mt-0">
              <div className="rounded bg-panel p-5 lg:sticky lg:top-24">
                <p className="eyebrow">{t('relatedCategory')}</p>
                <FastLink
                  href={relatedHref}
                  className="mt-1 flex min-h-10 items-center justify-between gap-3 font-display text-lg font-semibold no-underline link-fill"
                >
                  {related.translations[locale]?.name}
                  <ArrowRight className="size-5 shrink-0" aria-hidden="true" strokeWidth={1.5} />
                </FastLink>
              </div>
            </aside>
          ) : null}
        </div>
        {products.length ? (
          <section className="mt-16" aria-labelledby="guide-products-title">
            <h2 id="guide-products-title">{t('products')}</h2>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((p) => (
                <li key={p.id}>
                  <ProductCard product={p} className="h-full" />
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        {others.length ? (
          <section className="mt-16" aria-labelledby="guide-related-title">
            <h2 id="guide-related-title">{t('related')}</h2>
            <ul className="mt-6 grid gap-4 md:grid-cols-3">
              {others.map((g) => (
                <li key={g.id}>
                  <FastLink
                    href={g.href}
                    className="flex h-full items-center justify-between gap-3 rounded border border-border bg-paper p-4 font-semibold press-box no-underline"
                  >
                    {g.title}
                    <ArrowRight className="size-4 shrink-0" aria-hidden="true" strokeWidth={1.5} />
                  </FastLink>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </article>
    </AlternateLinksProvider>
  );
}
