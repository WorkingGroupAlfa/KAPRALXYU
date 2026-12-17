import type { Metadata } from 'next';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { getPathname } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { prisma } from '@/lib/db';
import { mediaUrl } from '@/lib/media';
import { categoryHref, getCategoryTree, type CategoryNode } from '@/lib/catalog/tree';
import { buildAlternates } from '@/lib/seo/alternates';
import { breadcrumbJsonLd } from '@/lib/seo/jsonld';
import { Breadcrumbs } from '@/components/catalog/breadcrumbs';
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

/** Studio renders of each category (public/catalog/categories), one shared camera angle. */
const CATEGORY_ART: Record<string, string> = {
  'nastenne-klimatizacie': 'wall-mounted',
  'parapetne-klimatizacie': 'floor-console',
  'kazetove-klimatizacie': 'cassette',
  'kanalove-klimatizacie': 'ducted',
  'multisplit-klimatizacie': 'multi-split',
  'vetranie-rekuperacia': 'ventilation',
  prislusenstvo: 'accessories',
  sluzby: 'installation',
};

interface CategoryStats {
  count: number;
  image: { src: string; width: number; height: number } | null;
}

/** Active product count per category (rolled up to parents) and one photo to represent it. */
async function loadStats(tree: CategoryNode[]): Promise<Map<string, CategoryStats>> {
  const products = await prisma.product.findMany({
    where: { status: 'ACTIVE' },
    select: {
      categoryId: true,
      primaryMedia: { select: { storageKey: true, sizeBytes: true, width: true, height: true } },
    },
    orderBy: [{ isFeatured: 'desc' }, { createdAt: 'asc' }],
  });
  const own = new Map<string, CategoryStats>();
  for (const p of products) {
    const s = own.get(p.categoryId) ?? { count: 0, image: null };
    s.count += 1;
    const m = p.primaryMedia;
    if (!s.image && m && m.sizeBytes > 0)
      s.image = { src: mediaUrl(m.storageKey), width: m.width ?? 400, height: m.height ?? 300 };
    own.set(p.categoryId, s);
  }
  const stats = new Map<string, CategoryStats>();
  const visit = (node: CategoryNode): CategoryStats => {
    const total: CategoryStats = { ...(own.get(node.id) ?? { count: 0, image: null }) };
    for (const child of node.children) {
      const c = visit(child);
      total.count += c.count;
      total.image ??= c.image;
    }
    stats.set(node.id, total);
    return total;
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
    const art = CATEGORY_ART[node.key];
    const tr = node.translations[locale];
    const href = categoryHref(node, locale);
    const s = stats.get(node.id);
    if (!tr || !href || !s) return null;
    const note = hint(node.key) ?? tr.metaDescription;
    return (
      <li key={node.id}>
        <a
          href={href}
          className="group flex h-full flex-col overflow-hidden rounded border border-border bg-paper no-underline transition hover:-translate-y-0.5 hover:border-ink hover:shadow-[0_8px_24px_-12px_rgba(0,0,0,0.25)] focus-visible:border-ink"
        >
          <div
            className={`relative flex items-center justify-center overflow-hidden bg-[#F2F3F5] ${size === 'lg' ? 'aspect-[4/3]' : 'aspect-[16/9]'}`}
          >
            {art ? (
              <Image
                src={`/catalog/categories/${art}.webp`}
                alt=""
                fill
                className="object-cover transition-transform duration-300 group-hover:scale-105"
                sizes={size === 'lg' ? '(min-width: 1280px) 240px, (min-width: 640px) 45vw, 90vw' : '(min-width: 1024px) 400px, 90vw'}
              />
            ) : s.image ? (
              <Image
                src={s.image.src}
                alt=""
                width={s.image.width}
                height={s.image.height}
                className="max-h-[70%] w-auto max-w-[75%] object-contain transition-transform duration-300 group-hover:scale-105"
                sizes="240px"
              />
            ) : (
              <IndoorUnitSchematic className="h-auto w-2/5 text-steel" />
            )}
            <span className="data absolute right-3 top-3 rounded-full bg-paper px-2.5 py-1 text-xs font-semibold text-ink shadow-sm">
              {t('results', { count: s.count })}
            </span>
          </div>
          <div className="flex flex-1 flex-col p-5">
            <span
              className={`font-display font-semibold text-ink ${size === 'lg' ? 'text-xl' : 'text-lg'}`}
            >
              {tr.name}
            </span>
            {note ? <span className="mt-1.5 line-clamp-2 text-sm text-steel">{note}</span> : null}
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
      <p className="mt-3 max-w-[40rem] text-lg text-steel">{t('intro')}</p>

      {acRoot && acTypes.length > 0 ? (
        <section className="mt-10" aria-labelledby="catalog-ac">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 id="catalog-ac" className="text-2xl">
              {t('index.acByType')}
            </h2>
            {acHref ? (
              <a href={acHref} className="inline-flex items-center gap-1 text-sm font-semibold">
                {acRoot.translations[locale]?.name} ·{' '}
                {t('results', { count: stats.get(acRoot.id)?.count ?? 0 })}
                <ArrowRight className="size-4" aria-hidden="true" strokeWidth={2} />
              </a>
            ) : null}
          </div>
          <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {acTypes.map((n) => tile(n, 'lg'))}
          </ul>
        </section>
      ) : null}

      {others.length > 0 ? (
        <section className="mt-14" aria-labelledby="catalog-more">
          <h2 id="catalog-more" className="text-2xl">
            {t('index.more')}
          </h2>
          <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((n) => tile(n, 'sm'))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
