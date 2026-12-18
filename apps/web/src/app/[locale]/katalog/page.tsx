import type { Metadata } from 'next';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { getPathname } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { prisma } from '@/lib/db';
import { mediaUrl } from '@/lib/media';
import {
  categoryHref,
  collectCategoryIds,
  getCategoryTree,
  type CategoryNode,
} from '@/lib/catalog/tree';
import { buildAlternates } from '@/lib/seo/alternates';
import { breadcrumbJsonLd } from '@/lib/seo/jsonld';
import { Breadcrumbs } from '@/components/catalog/breadcrumbs';
import { buttonClassName } from '@/components/ui/button';
import { IndoorUnitSchematic } from '@/components/catalog/media-image';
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

/** Services have no product photo: a picture of our own installation stands for them. */
const SERVICES_PHOTO = '/works/daikin-family-house.webp';

interface CategoryStats {
  count: number;
  /** Main photo of the product in the middle of the category's price range. */
  photo: string | null;
}

/** Active product count and a representative photo per category, rolled up to parents. */
async function loadStats(tree: CategoryNode[]): Promise<Map<string, CategoryStats>> {
  const products = await prisma.product.findMany({
    where: { status: 'ACTIVE' },
    select: {
      sku: true,
      categoryId: true,
      fulfillmentKind: true,
      primaryMedia: { select: { storageKey: true, sizeBytes: true } },
      variants: { where: { isDefault: true }, select: { priceCents: true }, take: 1 },
    },
  });
  const stats = new Map<string, CategoryStats>();
  const visit = (node: CategoryNode) => {
    node.children.forEach(visit);
    const ids = new Set(collectCategoryIds(node));
    const inside = products.filter((p) => ids.has(p.categoryId));
    // Multi-split mixes outdoor units (pallet) with indoor ones that look like the other categories.
    const pallets = inside.filter((p) => p.fulfillmentKind === 'PALLET');
    const priced = (pallets.length > 0 ? pallets : inside)
      .flatMap((p) => {
        const price = p.variants[0]?.priceCents;
        const media = p.primaryMedia;
        return price && media && media.sizeBytes > 0
          ? [{ price, sku: p.sku, key: media.storageKey }]
          : [];
      })
      .sort((a, b) => a.price - b.price || a.sku.localeCompare(b.sku));
    const middle = priced[Math.floor((priced.length - 1) / 2)];
    stats.set(node.id, { count: inside.length, photo: middle ? mediaUrl(middle.key) : null });
  };
  tree.forEach(visit);
  return stats;
}

/**
 * Catalogue index built for "one click to the right shelf": every air-conditioner type is a
 * large tile of its own (photo, plain-language hint, model count), followed by the remaining
 * root categories. Categories without products are not shown.
 */
export default async function CatalogPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('catalog');
  const tc = await getTranslations('common');
  const tree = await getCategoryTree();
  const stats = await loadStats(tree);
  const home = getPathname({ href: '/', locale });
  const here = getPathname({ href: '/katalog', locale });

  const hints = (t.raw as (key: string) => unknown)('index.hints') as Record<string, string>;
  const hint = (key: string) => hints[key] ?? null;
  const filled = (n: CategoryNode) => (stats.get(n.id)?.count ?? 0) > 0;

  // The root with stocked subcategories (air conditioning) is unfolded into its types.
  const acRoot = tree.find((r) => r.children.some(filled));
  const acTypes = acRoot ? acRoot.children.filter(filled) : [];
  const acHref = acRoot ? categoryHref(acRoot, locale) : null;
  const others = tree.filter((r) => r !== acRoot && filled(r));

  const tile = (node: CategoryNode, size: 'lg' | 'sm') => {
    const tr = node.translations[locale];
    const href = categoryHref(node, locale);
    const s = stats.get(node.id);
    if (!tr || !href || !s) return null;
    const services = node.key === 'sluzby';
    const photo = services ? SERVICES_PHOTO : s.photo;
    const note = hint(node.key) ?? tr.metaDescription;
    return (
      <li key={node.id}>
        <a
          href={href}
          className={`group flex h-full overflow-hidden rounded border border-border bg-paper no-underline transition hover:border-ink hover:shadow-[0_8px_24px_-12px_rgba(0,0,0,0.25)] focus-visible:border-ink ${size === 'lg' ? 'sm:flex-col' : ''}`}
        >
          <div
            className={`relative flex items-center justify-center overflow-hidden min-h-36 w-2/5 shrink-0 ${size === 'lg' ? 'sm:aspect-[4/3] sm:w-full' : 'sm:min-h-48'}`}
          >
            {photo ? (
              <Image
                src={photo}
                alt=""
                fill
                className={`transition-transform duration-300 group-hover:scale-105 ${services ? 'object-cover' : 'object-contain'}`}
                sizes={
                  size === 'lg'
                    ? '(min-width: 1280px) 240px, (min-width: 640px) 45vw, 40vw'
                    : '(min-width: 1024px) 260px, 40vw'
                }
              />
            ) : (
              <IndoorUnitSchematic className="h-auto w-2/5 text-steel" />
            )}
          </div>
          <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
            <span className="font-display text-lg font-semibold leading-snug text-ink">
              {tr.name}
            </span>
            {note ? <span className="mt-1.5 text-sm text-steel">{note}</span> : null}
            <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-semibold text-frost-strong">
              {t('index.browse')}
              <ArrowRight
                className="size-4 transition-transform group-hover:translate-x-1"
                aria-hidden="true"
                strokeWidth={2}
              />
            </span>
          </div>
        </a>
      </li>
    );
  };

  return (
    <div className="container-content page-gap">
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
      <p className="mt-3 max-w-[40rem] text-lg text-steel">{t('intro')}</p>

      {acRoot && acTypes.length > 0 ? (
        <section className="mt-10" aria-labelledby="catalog-ac">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="catalog-ac">{t('index.acByType')}</h2>
            {acHref ? (
              <a href={acHref} className={buttonClassName('secondary', 'sm', 'no-underline')}>
                {t('index.allAc')}
              </a>
            ) : null}
          </div>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-5">
            {acTypes.map((n) => tile(n, 'lg'))}
          </ul>
        </section>
      ) : null}

      {others.length > 0 ? (
        <section className="mt-12 md:mt-16" aria-labelledby="catalog-more">
          <h2 id="catalog-more">{t('index.more')}</h2>
          <ul className="mt-5 grid gap-3 sm:gap-4 md:grid-cols-2">
            {others.map((n) => tile(n, 'sm'))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
