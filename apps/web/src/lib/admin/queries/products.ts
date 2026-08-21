import 'server-only';
import type { EnergyClass, ProductStatus, ProductType } from '@karpan/db';
import { prisma } from '@/lib/db';
import type { Prisma } from '@karpan/db';
import { firstParam, parseTableState, type RawParams } from '../table';
import type { AppLocale } from '@karpan/shared';

/** Product list for the admin table: one row per product with the default variant + inventory. */

export const PRODUCT_SORT_FIELDS = [
  'name',
  'sku',
  'price',
  'stock',
  'updatedAt',
  'status',
] as const;
export type ProductSortField = (typeof PRODUCT_SORT_FIELDS)[number];

export interface ProductListFilters {
  q?: string;
  category?: string;
  brand?: string;
  status?: ProductStatus;
  outOfStock?: boolean;
  untranslated?: boolean;
  noLabel?: boolean;
  type?: ProductType;
}

export function parseProductFilters(raw: RawParams): ProductListFilters {
  const status = firstParam(raw, 'status');
  const type = firstParam(raw, 'type');
  return {
    q: firstParam(raw, 'q'),
    category: firstParam(raw, 'category'),
    brand: firstParam(raw, 'brand'),
    status: status === 'DRAFT' || status === 'ACTIVE' || status === 'ARCHIVED' ? status : undefined,
    type: type === 'PHYSICAL' || type === 'SERVICE' || type === 'BUNDLE' ? type : undefined,
    outOfStock: firstParam(raw, 'outOfStock') === '1',
    untranslated: firstParam(raw, 'untranslated') === '1',
    noLabel: firstParam(raw, 'noLabel') === '1',
  };
}

export interface ProductRow {
  id: string;
  sku: string;
  type: ProductType;
  status: ProductStatus;
  name: string;
  categoryName: string;
  brandName: string | null;
  variantId: string;
  priceCents: number;
  compareAtPriceCents: number | null;
  costCents: number | null;
  onHand: number;
  reserved: number;
  reorderPoint: number;
  translations: Record<AppLocale, boolean>;
  hasEnergyLabel: boolean;
  needsEnergyLabel: boolean;
  energyClassCooling: EnergyClass | null;
  updatedAt: Date;
  variantCount: number;
}

/** Root categories whose PHYSICAL products fall under EU energy labelling (see spec 6.5). */
export const ENERGY_LABEL_CATEGORY_KEYS = [
  'klimatizacie',
  'tepelne-cerpadla',
  'vykurovanie',
  'vetranie-rekuperacia',
  'ohrievace-vody',
];

export async function energyLabelCategoryIds(): Promise<Set<string>> {
  const roots = await prisma.category.findMany({
    where: { slug: { in: ENERGY_LABEL_CATEGORY_KEYS } },
    select: { id: true },
  });
  const rootIds = roots.map((r) => r.id);
  const children = await prisma.category.findMany({
    where: { parentId: { in: rootIds } },
    select: { id: true },
  });
  return new Set([...rootIds, ...children.map((c) => c.id)]);
}

export async function listProducts(raw: RawParams): Promise<{
  rows: ProductRow[];
  total: number;
  page: number;
  pageCount: number;
  state: ReturnType<typeof parseTableState<ProductSortField>>;
}> {
  const f = parseProductFilters(raw);
  const state = parseTableState(raw, PRODUCT_SORT_FIELDS, { field: 'updatedAt', dir: 'desc' });
  const labelCats = await energyLabelCategoryIds();

  // Every filter is ANDed; the two OR-groups (search, untranslated) live inside AND so they never
  // overwrite each other when combined.
  const and: Prisma.ProductWhereInput[] = [];
  if (f.q)
    and.push({
      OR: [
        { sku: { contains: f.q, mode: 'insensitive' } },
        { variants: { some: { sku: { contains: f.q, mode: 'insensitive' } } } },
        { translations: { some: { name: { contains: f.q, mode: 'insensitive' } } } },
      ],
    });
  if (f.untranslated)
    and.push({
      OR: [
        { translations: { none: { locale: 'EN' } } },
        { translations: { none: { locale: 'DE' } } },
      ],
    });
  if (f.noLabel)
    and.push({
      type: 'PHYSICAL',
      categoryId: { in: [...labelCats] },
      documents: { none: { kind: 'ENERGY_LABEL' } },
    });
  const where: Prisma.ProductWhereInput = {
    ...(f.status ? { status: f.status } : {}),
    ...(f.type ? { type: f.type } : {}),
    ...(f.category ? { categoryId: f.category } : {}),
    ...(f.brand ? { brandId: f.brand } : {}),
    ...(f.outOfStock
      ? {
          stockPolicy: 'TRACKED',
          variants: { every: { inventory: { quantityOnHand: { lte: 0 } } } },
        }
      : {}),
    ...(and.length ? { AND: and } : {}),
  };

  const orderBy: Prisma.ProductOrderByWithRelationInput =
    state.sort.field === 'sku'
      ? { sku: state.sort.dir }
      : state.sort.field === 'status'
        ? { status: state.sort.dir }
        : { updatedAt: state.sort.dir };

  const [total, products] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      orderBy,
      skip: (state.page - 1) * state.pageSize,
      take: state.pageSize,
      include: {
        translations: { select: { locale: true, name: true } },
        category: {
          include: { translations: { where: { locale: 'SK' }, select: { name: true } } },
        },
        brand: { include: { translations: { where: { locale: 'SK' }, select: { name: true } } } },
        variants: { include: { inventory: true }, orderBy: { isDefault: 'desc' } },
        documents: { where: { kind: 'ENERGY_LABEL' }, select: { id: true } },
      },
    }),
  ]);

  let rows: ProductRow[] = products.map((p) => {
    const v = p.variants[0];
    const sk = p.translations.find((t) => t.locale === 'SK');
    return {
      id: p.id,
      sku: p.sku,
      type: p.type,
      status: p.status,
      name: sk?.name ?? p.translations[0]?.name ?? p.sku,
      categoryName: p.category.translations[0]?.name ?? p.category.slug,
      brandName: p.brand?.translations[0]?.name ?? null,
      variantId: v?.id ?? '',
      priceCents: v?.priceCents ?? 0,
      compareAtPriceCents: v?.compareAtPriceCents ?? null,
      costCents: v?.costCents ?? null,
      onHand: v?.inventory?.quantityOnHand ?? 0,
      reserved: v?.inventory?.quantityReserved ?? 0,
      reorderPoint: v?.inventory?.reorderPoint ?? 0,
      translations: {
        sk: p.translations.some((t) => t.locale === 'SK'),
        en: p.translations.some((t) => t.locale === 'EN'),
        de: p.translations.some((t) => t.locale === 'DE'),
        uk: p.translations.some((t) => t.locale === 'UK'),
      },
      hasEnergyLabel: p.documents.length > 0,
      needsEnergyLabel: p.type === 'PHYSICAL' && labelCats.has(p.categoryId),
      energyClassCooling: p.energyClassCooling,
      updatedAt: p.updatedAt,
      variantCount: p.variants.length,
    };
  });
  // Name/price/stock sorting happens on the current page's rows (DB sort on relations is not stable across locales).
  if (state.sort.field === 'name')
    rows = rows.sort(
      (a, b) => a.name.localeCompare(b.name, 'sk') * (state.sort.dir === 'asc' ? 1 : -1),
    );
  if (state.sort.field === 'price')
    rows = rows.sort((a, b) => (a.priceCents - b.priceCents) * (state.sort.dir === 'asc' ? 1 : -1));
  if (state.sort.field === 'stock')
    rows = rows.sort((a, b) => (a.onHand - b.onHand) * (state.sort.dir === 'asc' ? 1 : -1));

  return {
    rows,
    total,
    page: state.page,
    pageCount: Math.max(1, Math.ceil(total / state.pageSize)),
    state,
  };
}

export async function getFilterOptions(): Promise<{
  categories: Array<{ id: string; name: string; depth: number }>;
  brands: Array<{ id: string; name: string }>;
}> {
  const [categories, brands] = await Promise.all([
    prisma.category.findMany({
      orderBy: [{ sortOrder: 'asc' }],
      include: { translations: { where: { locale: 'SK' } } },
    }),
    prisma.brand.findMany({ include: { translations: { where: { locale: 'SK' } } } }),
  ]);
  const byId = new Map(categories.map((c) => [c.id, c]));
  const depth = (id: string, d = 0): number => {
    const c = byId.get(id);
    return c?.parentId ? depth(c.parentId, d + 1) : d;
  };
  const ordered = [...categories].sort((a, b) => {
    const pa = a.parentId
      ? (byId.get(a.parentId)?.sortOrder ?? 0) * 100 + a.sortOrder
      : a.sortOrder * 100;
    const pb = b.parentId
      ? (byId.get(b.parentId)?.sortOrder ?? 0) * 100 + b.sortOrder
      : b.sortOrder * 100;
    return pa - pb;
  });
  return {
    categories: ordered.map((c) => ({
      id: c.id,
      name: c.translations[0]?.name ?? c.slug,
      depth: depth(c.id),
    })),
    brands: brands.map((b) => ({ id: b.id, name: b.translations[0]?.name ?? b.slug })),
  };
}
