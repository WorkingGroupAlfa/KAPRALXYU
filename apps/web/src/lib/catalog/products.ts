import { unstable_cache } from '@/lib/data-cache';
import { toDbLocale, type AppLocale } from '@karpan/shared';
import type { EnergyClass, ProductType, StockPolicy } from '@karpan/db';
import { Prisma, prisma } from '@/lib/db';
import { cacheTags, REVALIDATE_SECONDS } from '@/lib/cache';
import { getPathname } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { PAGE_SIZE, type ListingFilters } from './filters';
import { collectCategoryIds, flattenTree, getCategoryTree, type CategoryNode } from './tree';
import { sanitizeHtml } from '@/lib/html/sanitize';
import { mediaUrl } from '@/lib/media';

/**
 * Product read models. Everything returned here is plain JSON (no Decimal/Date instances)
 * so it survives unstable_cache serialisation and can be passed to client components.
 */

export type ThermalMode = 'cooling' | 'heating' | 'both';

/**
 * What is in the box: a complete single-split set, or only one half of a multi-split system.
 * Derived from the model attributes; null for accessories, services and anything without them.
 */
export type UnitKind = 'set' | 'indoor' | 'outdoor';

export interface ImageDto {
  url: string | null; // null → schematic placeholder
  alt: string;
  width: number;
  height: number;
  blurDataUrl: string | null;
}

export interface StockDto {
  onHand: number;
  reserved: number;
  available: number;
  leadTimeDays: number;
  policy: StockPolicy;
  status: 'in_stock' | 'backorder' | 'sold_out' | 'service';
}

export interface ProductCardDto {
  id: string;
  sku: string;
  type: ProductType;
  name: string;
  slug: string;
  href: string;
  shortDescription: string | null;
  brandName: string | null;
  brandSlug: string | null;
  categoryId: string;
  variantId: string;
  priceCents: number;
  compareAtPriceCents: number | null;
  /** Lowest gross price in the 30 days before the current reduction (§ 7 Act 108/2024); null when no reduction. */
  lowestPrice30dCents: number | null;
  vatRateBp: number;
  recyclingFeeCents: number | null;
  stock: StockDto;
  image: ImageDto | null;
  coolingKw: number | null;
  heatingKw: number | null;
  areaMinM2: number | null;
  areaMaxM2: number | null;
  energyClassCooling: EnergyClass | null;
  energyClassHeating: EnergyClass | null;
  noiseIndoorDb: number | null;
  mode: ThermalMode | null;
  isInverter: boolean | null;
  hasWifi: boolean | null;
  refrigerantType: string | null;
  requiresCertifiedInstall: boolean;
  unitKind: UnitKind | null;
  indoorModel: string | null;
  outdoorModel: string | null;
  /** Accessories: the ranges the part fits. */
  compatibleWith: string | null;
  isFeatured: boolean;
  /** Relevance components. */
  marginCents: number;
}

export interface AttributeDto {
  groupKey: string;
  attrKey: string;
  unit: string | null;
  value: string;
}

export interface DocumentDto {
  kind: 'DECLARATION_CONFORMITY' | 'ENERGY_LABEL' | 'DATASHEET' | 'MANUAL';
  url: string;
  hasFile: boolean;
}

export interface VariantDto {
  id: string;
  sku: string;
  priceCents: number;
  compareAtPriceCents: number | null;
  lowestPrice30dCents: number | null;
  vatRateBp: number;
  recyclingFeeCents: number | null;
  isDefault: boolean;
  options: Array<{ key: string; value: string }>;
  stock: StockDto;
}

export interface ProductDetailDto extends ProductCardDto {
  descriptionHtml: string | null;
  metaTitle: string | null;
  metaDescription: string | null;
  uspBullets: string[];
  gallery: ImageDto[];
  attributes: AttributeDto[];
  documents: DocumentDto[];
  variants: VariantDto[];
  warrantyMonths: number;
  brandWarrantyMonths: number | null;
  /** Approved customer reviews (moderated in admin); aggregate only when at least one exists. */
  reviews: {
    count: number;
    average: number | null;
    items: Array<{
      id: string;
      authorName: string;
      rating: number;
      title: string | null;
      body: string;
      createdAt: string;
      isVerifiedPurchase: boolean;
    }>;
  };
  /** GPSR identification (Reg. (EU) 2023/988 art. 9/19): manufacturer + EU responsible person. */
  manufacturer: {
    name: string;
    address: string | null;
    email: string | null;
    euResponsibleName: string | null;
    euResponsibleAddress: string | null;
    euResponsibleEmail: string | null;
  } | null;
  seer: number | null;
  scop: number | null;
  noiseOutdoorDb: number | null;
  refrigerantType: string | null;
  refrigerantChargeKg: number | null;
  refrigerantGwp: number | null;
  operatingTempMinC: number | null;
  operatingTempMaxC: number | null;
  energyScaleTop: EnergyClass | null;
  energyScaleBottom: EnergyClass | null;
  isInverter: boolean | null;
  hasWifi: boolean | null;
  weightGrams: number | null;
  fulfillmentKind: string;
  /** Localized product paths for hreflang and the language switcher. */
  pathsByLocale: Partial<Record<AppLocale, string>>;
  faq: Array<{ question: string; answer: string }>;
  gtin: string | null;
  updatedAt: string;
}

function toImage(
  media: {
    storageKey: string;
    sizeBytes: number;
    width: number | null;
    height: number | null;
    blurDataUrl: string | null;
    altSk: string | null;
    altEn: string | null;
    altDe: string | null;
    altUk: string | null;
  } | null,
  locale: AppLocale,
): ImageDto | null {
  if (!media) return null;
  const alt =
    { sk: media.altSk, en: media.altEn, de: media.altDe, uk: media.altUk }[locale] ??
    media.altSk ??
    '';
  return {
    url: media.sizeBytes > 0 ? mediaUrl(media.storageKey) : null,
    alt,
    width: media.width ?? 1200,
    height: media.height ?? 900,
    blurDataUrl: media.blurDataUrl,
  };
}

function toStock(
  inv: { quantityOnHand: number; quantityReserved: number; leadTimeDays: number } | null,
  policy: StockPolicy,
  type: ProductType,
): StockDto {
  const onHand = inv?.quantityOnHand ?? 0;
  const reserved = inv?.quantityReserved ?? 0;
  const available = Math.max(0, onHand - reserved);
  const leadTimeDays = inv?.leadTimeDays ?? 2;
  let status: StockDto['status'];
  if (type === 'SERVICE') status = 'service';
  else if (available > 0) status = 'in_stock';
  else if (policy === 'TRACKED') status = 'sold_out';
  else status = 'backorder';
  return { onHand, reserved, available, leadTimeDays, policy, status };
}

function modeOf(cooling: number | null, heating: number | null): ThermalMode | null {
  if (cooling && heating) return 'both';
  if (cooling) return 'cooling';
  if (heating) return 'heating';
  return null;
}

export function productHref(slug: string, locale: AppLocale): string {
  return getPathname({ href: { pathname: '/produkt/[slug]', params: { slug } }, locale });
}

const cardInclude = {
  translations: true,
  attributes: {
    where: { attrKey: { in: ['indoor_model', 'outdoor_model', 'compatible_with'] } },
  },
  brand: { include: { translations: true } },
  primaryMedia: true,
  variants: {
    include: {
      inventory: true,
      optionValues: true,
      // Recent price history for the "lowest price in 30 days" disclosure on reductions.
      priceHistory: { orderBy: { validFrom: 'desc' as const }, take: 30 },
    },
    orderBy: { isDefault: 'desc' as const },
  },
} satisfies Prisma.ProductInclude;

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

/**
 * Lowest price that was in effect during the 30 days before now, counting only when a reduction
 * is announced (compare-at > price). Uses the history rows inside the window plus the price that was
 * in effect when the window opened. Falls back to the current price when no history exists.
 */
export function lowestPrice30d(
  variant: {
    priceCents: number;
    compareAtPriceCents: number | null;
    priceHistory: Array<{ priceCents: number; validFrom: Date }>;
  },
  now = Date.now(),
): number | null {
  if (!variant.compareAtPriceCents || variant.compareAtPriceCents <= variant.priceCents)
    return null;
  const cutoff = now - THIRTY_DAYS_MS;
  let lowest = variant.priceCents;
  let sawBefore = false;
  for (const h of variant.priceHistory) {
    // rows are newest first
    if (h.validFrom.getTime() >= cutoff) {
      lowest = Math.min(lowest, h.priceCents);
    } else if (!sawBefore) {
      lowest = Math.min(lowest, h.priceCents); // price in effect at the start of the window
      sawBefore = true;
    }
  }
  return lowest;
}

type CardRow = Prisma.ProductGetPayload<{ include: typeof cardInclude }>;

function toCard(row: CardRow, locale: AppLocale): ProductCardDto | null {
  const t = row.translations.find((x) => x.locale === toDbLocale(locale));
  const variant = row.variants[0];
  if (!t || !variant) return null;
  const brandT =
    row.brand?.translations.find((x) => x.locale === toDbLocale(locale)) ??
    row.brand?.translations[0];
  const cooling = row.coolingCapacityKw ? Number(row.coolingCapacityKw) : null;
  const heating = row.heatingCapacityKw ? Number(row.heatingCapacityKw) : null;
  // Model codes and range names are the same in every language.
  const attr = (key: string) => row.attributes.find((a) => a.attrKey === key)?.valueSk || null;
  const indoorModel = attr('indoor_model');
  const outdoorModel = attr('outdoor_model');
  return {
    id: row.id,
    sku: row.sku,
    type: row.type,
    name: t.name,
    slug: t.slug,
    href: productHref(t.slug, locale),
    shortDescription: t.shortDescription,
    brandName: brandT?.name ?? null,
    brandSlug: row.brand?.slug ?? null,
    categoryId: row.categoryId,
    variantId: variant.id,
    priceCents: variant.priceCents,
    compareAtPriceCents: variant.compareAtPriceCents,
    lowestPrice30dCents: lowestPrice30d(variant),
    vatRateBp: variant.vatRateBp,
    recyclingFeeCents: variant.recyclingFeeCents,
    stock: toStock(variant.inventory, row.stockPolicy, row.type),
    image: toImage(row.primaryMedia, locale),
    coolingKw: cooling,
    heatingKw: heating,
    areaMinM2: row.recommendedAreaMinM2,
    areaMaxM2: row.recommendedAreaMaxM2,
    energyClassCooling: row.energyClassCooling,
    energyClassHeating: row.energyClassHeating,
    noiseIndoorDb: row.noiseIndoorDb,
    mode: modeOf(cooling, heating),
    isInverter: row.isInverter,
    hasWifi: row.hasWifi,
    refrigerantType: row.refrigerantType,
    requiresCertifiedInstall: row.requiresCertifiedInstall,
    unitKind:
      indoorModel && outdoorModel
        ? 'set'
        : indoorModel
          ? 'indoor'
          : outdoorModel
            ? 'outdoor'
            : null,
    indoorModel,
    outdoorModel,
    compatibleWith: attr('compatible_with'),
    isFeatured: row.isFeatured,
    marginCents: variant.priceCents - (variant.costCents ?? Math.round(variant.priceCents * 0.7)),
  };
}

// ---------------------------------------------------------------------------
// Listing
// ---------------------------------------------------------------------------

export interface ListingResult {
  items: ProductCardDto[];
  total: number;
  page: number;
  pageCount: number;
  facets: {
    brands: Array<{ slug: string; name: string; count: number }>;
    classes: Array<{ value: EnergyClass; count: number }>;
    refrigerants: Array<{ value: string; count: number }>;
    kwRange: { min: number; max: number } | null;
    priceRange: { min: number; max: number } | null; // EUR
  };
}

const CLASS_ORDER: EnergyClass[] = ['APPP', 'APP', 'AP', 'A', 'B', 'C', 'D', 'E', 'F', 'G'];

function relevanceScore(p: ProductCardDto): number {
  const stockScore =
    p.stock.status === 'in_stock' ? 1_000_000 : p.stock.status === 'backorder' ? 500_000 : 0;
  const featured = p.isFeatured ? 100_000 : 0;
  return stockScore + featured + Math.min(p.marginCents, 99_999);
}

function sortCards(items: ProductCardDto[], sort: ListingFilters['sort']): ProductCardDto[] {
  const copy = [...items];
  switch (sort) {
    case 'price-asc':
      return copy.sort((a, b) => a.priceCents - b.priceCents);
    case 'price-desc':
      return copy.sort((a, b) => b.priceCents - a.priceCents);
    case 'efficiency':
      return copy.sort(
        (a, b) =>
          CLASS_ORDER.indexOf(a.energyClassCooling ?? 'G') -
          CLASS_ORDER.indexOf(b.energyClassCooling ?? 'G'),
      );
    case 'noise':
      return copy.sort((a, b) => (a.noiseIndoorDb ?? 99) - (b.noiseIndoorDb ?? 99));
    default:
      return copy.sort((a, b) => relevanceScore(b) - relevanceScore(a));
  }
}

function applyFilters(items: ProductCardDto[], f: ListingFilters): ProductCardDto[] {
  return items.filter((p) => {
    if (f.kw && (p.coolingKw === null || p.coolingKw < f.kw.min || p.coolingKw > f.kw.max))
      return false;
    if (f.price && (p.priceCents < f.price.min * 100 || p.priceCents > f.price.max * 100))
      return false;
    if (f.brand && (!p.brandSlug || !f.brand.includes(p.brandSlug))) return false;
    if (
      f.class &&
      (!p.energyClassCooling || !f.class.includes(p.energyClassCooling as (typeof f.class)[number]))
    )
      return false;
    if (f.noise !== undefined && (p.noiseIndoorDb === null || p.noiseIndoorDb > f.noise))
      return false;
    if (f.stock && p.stock.status !== 'in_stock') return false;
    if (f.inverter && !p.isInverter) return false;
    if (f.wifi && !p.hasWifi) return false;
    if (f.refrigerant && p.refrigerantType !== f.refrigerant) return false;
    return true;
  });
}

async function loadCategoryCards(
  categoryIds: string[],
  locale: AppLocale,
): Promise<ProductCardDto[]> {
  const rows = await prisma.product.findMany({
    where: {
      status: 'ACTIVE',
      categoryId: { in: categoryIds },
      translations: { some: { locale: toDbLocale(locale) } },
    },
    include: cardInclude,
  });
  return rows.map((r) => toCard(r, locale)).filter((c): c is ProductCardDto => c !== null);
}

/**
 * Lists products of a category subtree with URL filters. The catalogue is small (hundreds of
 * SKUs), so filtering/sorting happens in memory on top of one cached DB read per category —
 * relevance needs stock + margin which SQL ORDER BY cannot express cheaply anyway.
 */
export async function listCategoryProducts(
  category: CategoryNode,
  locale: AppLocale,
  filters: ListingFilters,
): Promise<ListingResult> {
  const ids = collectCategoryIds(category);
  const cached = unstable_cache(
    () => loadCategoryCards(ids, locale),
    ['category-cards', category.id, locale],
    { revalidate: REVALIDATE_SECONDS, tags: [cacheTags.products, cacheTags.category(category.id)] },
  );
  const all = await cached();

  const filtered = applyFilters(all, filters);
  const sorted = sortCards(filtered, filters.sort);
  const pageCount = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const page = Math.min(filters.page, pageCount);
  const items = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const brandCounts = new Map<string, { name: string; count: number }>();
  const classCounts = new Map<EnergyClass, number>();
  const refrigerantCounts = new Map<string, number>();
  let kwMin = Infinity;
  let kwMax = -Infinity;
  let priceMin = Infinity;
  let priceMax = -Infinity;
  for (const p of all) {
    if (p.brandSlug && p.brandName) {
      const e = brandCounts.get(p.brandSlug) ?? { name: p.brandName, count: 0 };
      e.count += 1;
      brandCounts.set(p.brandSlug, e);
    }
    if (p.energyClassCooling)
      classCounts.set(p.energyClassCooling, (classCounts.get(p.energyClassCooling) ?? 0) + 1);
    if (p.refrigerantType)
      refrigerantCounts.set(p.refrigerantType, (refrigerantCounts.get(p.refrigerantType) ?? 0) + 1);
    if (p.coolingKw !== null) {
      kwMin = Math.min(kwMin, p.coolingKw);
      kwMax = Math.max(kwMax, p.coolingKw);
    }
    priceMin = Math.min(priceMin, p.priceCents);
    priceMax = Math.max(priceMax, p.priceCents);
  }

  return {
    items,
    total: sorted.length,
    page,
    pageCount,
    facets: {
      brands: [...brandCounts.entries()]
        .map(([slug, v]) => ({ slug, name: v.name, count: v.count }))
        .sort((a, b) => a.name.localeCompare(b.name)),
      classes: CLASS_ORDER.filter((c) => classCounts.has(c)).map((c) => ({
        value: c,
        count: classCounts.get(c) ?? 0,
      })),
      refrigerants: [...refrigerantCounts.entries()].map(([value, count]) => ({ value, count })),
      kwRange: Number.isFinite(kwMin)
        ? { min: Math.floor(kwMin * 10) / 10, max: Math.ceil(kwMax * 10) / 10 }
        : null,
      priceRange: Number.isFinite(priceMin)
        ? { min: Math.floor(priceMin / 100), max: Math.ceil(priceMax / 100) }
        : null,
    },
  };
}

// ---------------------------------------------------------------------------
// Featured / home
// ---------------------------------------------------------------------------

const isDiscounted = (c: ProductCardDto) =>
  c.compareAtPriceCents !== null && c.compareAtPriceCents > c.priceCents;

/**
 * Products of the home page: discounted ones first (a variant with a higher compare-at price), the
 * remaining places go to featured products.
 */
export const getHomeProducts = (locale: AppLocale, take = 4) =>
  unstable_cache(
    async () => {
      const rows = await prisma.product.findMany({
        where: {
          status: 'ACTIVE',
          type: 'PHYSICAL',
          OR: [
            { isFeatured: true },
            { variants: { some: { compareAtPriceCents: { not: null } } } },
          ],
        },
        include: cardInclude,
        orderBy: [{ isFeatured: 'desc' }, { updatedAt: 'desc' }],
      });
      const cards = rows
        .map((r) => toCard(r, locale))
        .filter((c): c is ProductCardDto => c !== null && c.stock.status !== 'sold_out');
      const products = [
        ...cards.filter(isDiscounted),
        ...cards.filter((c) => !isDiscounted(c)),
      ].slice(0, take);
      return { products, onSale: products.some(isDiscounted) };
    },
    ['home-products', locale, String(take)],
    { revalidate: REVALIDATE_SECONDS, tags: [cacheTags.products] },
  )();

/** Featured / in-stock products of a category subtree — used by guides for guide → product links. */
export const getCategoryHighlights = (category: CategoryNode, locale: AppLocale, take = 3) =>
  unstable_cache(
    async () => {
      const ids = collectCategoryIds(category);
      const rows = await prisma.product.findMany({
        where: { status: 'ACTIVE', categoryId: { in: ids } },
        include: cardInclude,
        orderBy: [{ isFeatured: 'desc' }, { updatedAt: 'desc' }],
        take: take * 3,
      });
      const cards = rows
        .map((r) => toCard(r, locale))
        .filter((c): c is ProductCardDto => c !== null);
      const inStock = cards.filter((c) => c.stock.status !== 'sold_out');
      return (inStock.length >= take ? inStock : cards).slice(0, take);
    },
    ['category-highlights', category.id, locale, String(take)],
    { revalidate: REVALIDATE_SECONDS, tags: [cacheTags.products, cacheTags.category(category.id)] },
  )();

// ---------------------------------------------------------------------------
// Detail
// ---------------------------------------------------------------------------

const detailInclude = {
  ...cardInclude,
  category: true,
  media: { include: { media: true }, orderBy: { sortOrder: 'asc' as const } },
  attributes: { orderBy: [{ sortOrder: 'asc' as const }] },
  documents: { include: { media: true } },
  faqItems: true,
  reviews: { where: { isApproved: true }, orderBy: { createdAt: 'desc' as const }, take: 20 },
} satisfies Prisma.ProductInclude;

type DetailRow = Prisma.ProductGetPayload<{ include: typeof detailInclude }>;

function toDetail(row: DetailRow, locale: AppLocale): ProductDetailDto | null {
  const card = toCard(row, locale);
  const t = row.translations.find((x) => x.locale === toDbLocale(locale));
  if (!card || !t) return null;
  const db = toDbLocale(locale);
  const pathsByLocale: Partial<Record<AppLocale, string>> = {};
  for (const tr of row.translations) {
    const l = tr.locale.toLowerCase() as AppLocale;
    pathsByLocale[l] = productHref(tr.slug, l);
  }
  const pick = (a: { valueSk: string; valueEn: string; valueDe: string; valueUk: string }) =>
    ({ sk: a.valueSk, en: a.valueEn, de: a.valueDe, uk: a.valueUk || a.valueEn })[locale];
  return {
    ...card,
    descriptionHtml: t.descriptionHtml ? sanitizeHtml(t.descriptionHtml) : null,
    metaTitle: t.metaTitle,
    metaDescription: t.metaDescription,
    uspBullets: t.uspBullets,
    gallery: row.media
      .filter((m) => m.kind === 'IMAGE' || m.kind === 'GALLERY')
      .map((m) => toImage(m.media, locale))
      .filter((i): i is ImageDto => i !== null),
    attributes: row.attributes.map((a) => ({
      groupKey: a.groupKey,
      attrKey: a.attrKey,
      unit: a.unit,
      value: pick(a),
    })),
    documents: row.documents
      .filter((d) => d.locale === db || d.locale === 'SK')
      // Prefer the current locale's document; fall back to SK.
      .sort((a, b) => (a.locale === db ? -1 : 1) - (b.locale === db ? -1 : 1))
      .filter((d, i, arr) => arr.findIndex((x) => x.kind === d.kind) === i)
      .map((d) => ({
        kind: d.kind,
        url: mediaUrl(d.media.storageKey),
        hasFile: d.media.sizeBytes > 0,
      })),
    variants: row.variants.map((v) => ({
      id: v.id,
      sku: v.sku,
      priceCents: v.priceCents,
      compareAtPriceCents: v.compareAtPriceCents,
      lowestPrice30dCents: lowestPrice30d(v),
      vatRateBp: v.vatRateBp,
      recyclingFeeCents: v.recyclingFeeCents,
      isDefault: v.isDefault,
      options: v.optionValues.map((o) => ({ key: o.optionKey, value: pick(o) })),
      stock: toStock(v.inventory, row.stockPolicy, row.type),
    })),
    warrantyMonths: row.warrantyMonths,
    brandWarrantyMonths: row.brand?.warrantyMonthsDefault ?? null,
    reviews: {
      count: row.reviews.length,
      average: row.reviews.length
        ? Math.round((row.reviews.reduce((s, r) => s + r.rating, 0) / row.reviews.length) * 10) / 10
        : null,
      // reviews in the visitor's language first, then the rest (verified purchases are marked)
      items: [...row.reviews]
        .sort((a, b) => Number(b.locale === db) - Number(a.locale === db))
        .slice(0, 10)
        .map((r) => ({
          id: r.id,
          authorName: r.authorName,
          rating: r.rating,
          title: r.title,
          body: r.body,
          createdAt: r.createdAt.toISOString(),
          isVerifiedPurchase: r.isVerifiedPurchase,
        })),
    },
    manufacturer: row.brand?.manufacturerName
      ? {
          name: row.brand.manufacturerName,
          address: row.brand.manufacturerAddress,
          email: row.brand.manufacturerEmail,
          euResponsibleName: row.brand.euResponsibleName,
          euResponsibleAddress: row.brand.euResponsibleAddress,
          euResponsibleEmail: row.brand.euResponsibleEmail,
        }
      : null,
    seer: row.seer ? Number(row.seer) : null,
    scop: row.scop ? Number(row.scop) : null,
    noiseOutdoorDb: row.noiseOutdoorDb,
    refrigerantType: row.refrigerantType,
    refrigerantChargeKg: row.refrigerantChargeKg ? Number(row.refrigerantChargeKg) : null,
    refrigerantGwp: row.refrigerantGwp,
    operatingTempMinC: row.operatingTempMinC,
    operatingTempMaxC: row.operatingTempMaxC,
    energyScaleTop: row.energyScaleTop,
    energyScaleBottom: row.energyScaleBottom,
    isInverter: row.isInverter,
    hasWifi: row.hasWifi,
    weightGrams: row.weightGrams,
    fulfillmentKind: row.fulfillmentKind,
    pathsByLocale,
    faq: row.faqItems
      .filter((f) => f.locale === db)
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((f) => ({ question: f.question, answer: f.answer })),
    gtin: row.variants[0]?.barcode ?? null,
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function getProductBySlug(
  slug: string,
  locale: AppLocale,
): Promise<ProductDetailDto | null> {
  const translation = await prisma.productTranslation.findUnique({
    where: { locale_slug: { locale: toDbLocale(locale), slug } },
    select: { productId: true },
  });
  if (!translation) return null;
  return getProductById(translation.productId, locale);
}

export const getProductById = (id: string, locale: AppLocale) =>
  unstable_cache(
    async () => {
      const row = await prisma.product.findFirst({
        where: { id, status: 'ACTIVE' },
        include: detailInclude,
      });
      return row ? toDetail(row, locale) : null;
    },
    ['product-detail', id, locale],
    { revalidate: REVALIDATE_SECONDS, tags: [cacheTags.product(id)] },
  )();

export interface RelatedDto {
  accessories: ProductCardDto[];
  requiredServices: ProductCardDto[];
  alternatives: ProductCardDto[];
  upsells: ProductCardDto[];
}

export const getRelatedProducts = (productId: string, locale: AppLocale) =>
  unstable_cache(
    async (): Promise<RelatedDto> => {
      const rels = await prisma.productRelation.findMany({
        where: { productId, relatedProduct: { status: 'ACTIVE' } },
        include: { relatedProduct: { include: cardInclude } },
        orderBy: { sortOrder: 'asc' },
      });
      const out: RelatedDto = {
        accessories: [],
        requiredServices: [],
        alternatives: [],
        upsells: [],
      };
      for (const r of rels) {
        const card = toCard(r.relatedProduct, locale);
        if (!card) continue;
        if (r.kind === 'ACCESSORY') out.accessories.push(card);
        else if (r.kind === 'REQUIRED_SERVICE') out.requiredServices.push(card);
        else if (r.kind === 'ALTERNATIVE') out.alternatives.push(card);
        else out.upsells.push(card);
      }
      return out;
    },
    ['product-related', productId, locale],
    { revalidate: REVALIDATE_SECONDS, tags: [cacheTags.product(productId), cacheTags.products] },
  )();

/** Fallback alternatives by capacity when no explicit relation exists (used for sold-out products). */
export async function getAlternativesByCapacity(
  product: ProductCardDto,
  locale: AppLocale,
  take = 3,
): Promise<ProductCardDto[]> {
  if (product.coolingKw === null) return [];
  const rows = await prisma.product.findMany({
    where: {
      status: 'ACTIVE',
      id: { not: product.id },
      categoryId: product.categoryId,
      coolingCapacityKw: {
        gte: new Prisma.Decimal(product.coolingKw * 0.85),
        lte: new Prisma.Decimal(product.coolingKw * 1.2),
      },
    },
    include: cardInclude,
    take: take * 2,
  });
  return sortCards(
    rows.map((r) => toCard(r, locale)).filter((c): c is ProductCardDto => c !== null),
    'relevance',
  ).slice(0, take);
}

/** Products for the compare page / sizing results by id (order preserved). */
export async function getProductCardsByIds(
  ids: string[],
  locale: AppLocale,
): Promise<ProductCardDto[]> {
  if (ids.length === 0) return [];
  const rows = await prisma.product.findMany({
    where: { id: { in: ids }, status: 'ACTIVE' },
    include: cardInclude,
  });
  const cards = rows.map((r) => toCard(r, locale)).filter((c): c is ProductCardDto => c !== null);
  return ids
    .map((id) => cards.find((c) => c.id === id))
    .filter((c): c is ProductCardDto => c !== undefined);
}

export async function getProductDetailsByIds(
  ids: string[],
  locale: AppLocale,
): Promise<ProductDetailDto[]> {
  const details = await Promise.all(ids.map((id) => getProductById(id, locale)));
  return details.filter((d): d is ProductDetailDto => d !== null);
}

/** Recommendation for the sizing calculator: wall-mounted units whose capacity window contains the demand. */
export async function recommendForCapacity(
  minKw: number,
  maxKw: number,
  locale: AppLocale,
  take = 3,
): Promise<{ items: ProductCardDto[]; total: number }> {
  const rows = await prisma.product.findMany({
    where: {
      status: 'ACTIVE',
      type: 'PHYSICAL',
      coolingCapacityKw: { gte: new Prisma.Decimal(minKw), lte: new Prisma.Decimal(maxKw) },
    },
    include: cardInclude,
  });
  const cards = sortCards(
    rows.map((r) => toCard(r, locale)).filter((c): c is ProductCardDto => c !== null),
    'relevance',
  );
  return { items: cards.slice(0, take), total: cards.length };
}

/** For sitemap: all active products with per-locale slugs. */
export async function getAllProductPaths(): Promise<
  Array<{ id: string; updatedAt: Date; paths: Partial<Record<AppLocale, string>> }>
> {
  const rows = await prisma.product.findMany({
    where: { status: 'ACTIVE' },
    select: { id: true, updatedAt: true, translations: { select: { locale: true, slug: true } } },
  });
  return rows.map((r) => {
    const paths: Partial<Record<AppLocale, string>> = {};
    for (const t of r.translations) {
      const l = t.locale.toLowerCase() as AppLocale;
      paths[l] = productHref(t.slug, l);
    }
    return { id: r.id, updatedAt: r.updatedAt, paths };
  });
}

export async function getAllCategoryPaths(): Promise<
  Array<{ id: string; paths: Partial<Record<AppLocale, string>> }>
> {
  const nodes = flattenTree(await getCategoryTree());
  return nodes.map((n) => {
    const paths: Partial<Record<AppLocale, string>> = {};
    for (const l of routing.locales) {
      const p = n.paths[l];
      if (p) paths[l] = l === routing.defaultLocale ? p : `/${l}${p}`;
    }
    return { id: n.id, paths };
  });
}
