import type { Metadata } from 'next';
import { ArrowRight } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { getPathname } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { categoryHref, getCategoryTree } from '@/lib/catalog/tree';
import { buildAlternates } from '@/lib/seo/alternates';
import { breadcrumbJsonLd } from '@/lib/seo/jsonld';
import { Breadcrumbs } from '@/components/catalog/breadcrumbs';
import { JsonLd } from '@/components/seo/json-ld';

// ISR: segment config must be a literal (Next.js static analysis).
export const revalidate = 3600;

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'catalog' });
  return {
    title: t('title'),
    description: t('metaDescription'),
    alternates: buildAlternates('/katalog', locale),
  };
}

/** Category index: the whole tree, grouped by root category. */
export default async function CatalogPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('catalog');
  const tc = await getTranslations('common');
  const tree = await getCategoryTree();
  const home = getPathname({ href: '/', locale });
  const here = getPathname({ href: '/katalog', locale });

  return (
    <div className="container-content py-8 md:py-12">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: tc('home'), href: home },
          { name: t('title'), href: here },
        ])}
      />
      <Breadcrumbs
        items={[
          { name: tc('home'), href: home },
          { name: t('title'), href: here },
        ]}
      />
      <h1 className="mt-4">{t('title')}</h1>
      <p className="mt-3 max-w-[40rem] text-steel">{t('intro')}</p>
      <ul className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {tree.map((root) => {
          const tr = root.translations[locale];
          const href = categoryHref(root, locale);
          if (!tr || !href) return null;
          return (
            <li key={root.id} className="rounded border border-border p-5">
              <a
                href={href}
                className="font-display text-xl font-semibold no-underline hover:underline"
              >
                {tr.name}
              </a>
              {tr.metaDescription ? (
                <p className="mt-2 text-sm text-steel">{tr.metaDescription}</p>
              ) : null}
              {root.children.length ? (
                <ul className="mt-4 flex flex-col gap-1">
                  {root.children.map((child) => {
                    const ct = child.translations[locale];
                    const chref = categoryHref(child, locale);
                    if (!ct || !chref) return null;
                    return (
                      <li key={child.id}>
                        <a
                          href={chref}
                          className="flex items-center gap-1 text-base no-underline hover:underline"
                        >
                          <ArrowRight
                            className="size-4 text-steel"
                            aria-hidden="true"
                            strokeWidth={1.5}
                          />
                          {ct.name}
                        </a>
                      </li>
                    );
                  })}
                </ul>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
