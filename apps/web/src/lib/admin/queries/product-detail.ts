import 'server-only';
import type { ProductDocumentKind, ProductMediaKind, ProductStatus } from '@karpan/db';
import { prisma } from '@/lib/db';
import { publicMediaUrl } from '@/lib/storage/s3';
import type { ProductFormValues } from '../schemas/product';
import type { DbLocale } from '@karpan/shared';

/** Product editor payload: form values + read-only side data (media, documents, status). */

export interface ProductEditorData {
  id: string;
  status: ProductStatus;
  publishedAt: string | null;
  updatedAt: string;
  values: ProductFormValues;
  media: Array<{
    mediaId: string;
    url: string;
    storageKey: string;
    kind: ProductMediaKind;
    alt: string;
    hasFile: boolean;
    isPrimary: boolean;
    width: number | null;
    height: number | null;
  }>;
  documents: Array<{
    kind: ProductDocumentKind;
    locale: DbLocale;
    url: string;
    hasFile: boolean;
    storageKey: string;
  }>;
  relationNames: Record<string, string>;
}

const emptyTranslation = {
  name: '',
  slug: '',
  shortDescription: '',
  descriptionHtml: '',
  metaTitle: '',
  metaDescription: '',
  uspBullets: [] as string[],
};

export function emptyProductValues(): ProductFormValues {
  return {
    sku: '',
    type: 'PHYSICAL',
    categoryId: '',
    brandId: null,
    fulfillmentKind: 'PARCEL',
    stockPolicy: 'TRACKED',
    warrantyMonths: 24,
    requiresCertifiedInstall: false,
    isFeatured: false,
    weightGrams: null,
    lengthMm: null,
    widthMm: null,
    heightMm: null,
    energyClassCooling: '',
    energyClassHeating: '',
    energyScaleTop: '',
    energyScaleBottom: '',
    seer: null,
    scop: null,
    coolingCapacityKw: null,
    heatingCapacityKw: null,
    noiseIndoorDb: null,
    noiseOutdoorDb: null,
    refrigerantType: '',
    refrigerantChargeKg: null,
    refrigerantGwp: null,
    operatingTempMinC: null,
    operatingTempMaxC: null,
    recommendedAreaMinM2: null,
    recommendedAreaMaxM2: null,
    isInverter: null,
    hasWifi: null,
    translations: {
      sk: { ...emptyTranslation },
      en: { ...emptyTranslation },
      de: { ...emptyTranslation },
      uk: { ...emptyTranslation },
    },
    variants: [
      {
        sku: '',
        priceCents: 0,
        compareAtPriceCents: null,
        costCents: null,
        vatRateBp: 2300,
        recyclingFeeCents: null,
        barcode: '',
        isDefault: true,
        reorderPoint: 0,
        leadTimeDays: 2,
        options: [],
      },
    ],
    attributes: [],
    relations: [],
  };
}

export async function getProductEditorData(id: string): Promise<ProductEditorData | null> {
  const p = await prisma.product.findUnique({
    where: { id },
    include: {
      translations: true,
      variants: {
        include: { inventory: true, optionValues: true },
        orderBy: [{ isDefault: 'desc' }, { createdAt: 'asc' }],
      },
      attributes: { orderBy: { sortOrder: 'asc' } },
      media: { include: { media: true }, orderBy: { sortOrder: 'asc' } },
      documents: { include: { media: true } },
      relationsFrom: {
        include: { relatedProduct: { include: { translations: { where: { locale: 'SK' } } } } },
        orderBy: { sortOrder: 'asc' },
      },
    },
  });
  if (!p) return null;
  const tr = (l: DbLocale) => {
    const t = p.translations.find((x) => x.locale === l);
    return t
      ? {
          name: t.name,
          slug: t.slug,
          shortDescription: t.shortDescription ?? '',
          descriptionHtml: t.descriptionHtml ?? '',
          metaTitle: t.metaTitle ?? '',
          metaDescription: t.metaDescription ?? '',
          uspBullets: t.uspBullets,
        }
      : { ...emptyTranslation };
  };
  const num = (v: { toNumber(): number } | null) => (v ? v.toNumber() : null);
  const values: ProductFormValues = {
    sku: p.sku,
    type: p.type,
    categoryId: p.categoryId,
    brandId: p.brandId,
    fulfillmentKind: p.fulfillmentKind,
    stockPolicy: p.stockPolicy,
    warrantyMonths: p.warrantyMonths,
    requiresCertifiedInstall: p.requiresCertifiedInstall,
    isFeatured: p.isFeatured,
    weightGrams: p.weightGrams,
    lengthMm: p.lengthMm,
    widthMm: p.widthMm,
    heightMm: p.heightMm,
    energyClassCooling: p.energyClassCooling ?? '',
    energyClassHeating: p.energyClassHeating ?? '',
    energyScaleTop: p.energyScaleTop ?? '',
    energyScaleBottom: p.energyScaleBottom ?? '',
    seer: num(p.seer),
    scop: num(p.scop),
    coolingCapacityKw: num(p.coolingCapacityKw),
    heatingCapacityKw: num(p.heatingCapacityKw),
    noiseIndoorDb: p.noiseIndoorDb,
    noiseOutdoorDb: p.noiseOutdoorDb,
    refrigerantType: p.refrigerantType ?? '',
    refrigerantChargeKg: num(p.refrigerantChargeKg),
    refrigerantGwp: p.refrigerantGwp,
    operatingTempMinC: p.operatingTempMinC,
    operatingTempMaxC: p.operatingTempMaxC,
    recommendedAreaMinM2: p.recommendedAreaMinM2,
    recommendedAreaMaxM2: p.recommendedAreaMaxM2,
    isInverter: p.isInverter,
    hasWifi: p.hasWifi,
    translations: { sk: tr('SK'), en: tr('EN'), de: tr('DE'), uk: tr('UK') },
    variants: p.variants.map((v) => ({
      id: v.id,
      sku: v.sku,
      priceCents: v.priceCents,
      compareAtPriceCents: v.compareAtPriceCents,
      costCents: v.costCents,
      vatRateBp: v.vatRateBp,
      recyclingFeeCents: v.recyclingFeeCents,
      barcode: v.barcode ?? '',
      isDefault: v.isDefault,
      reorderPoint: v.inventory?.reorderPoint ?? 0,
      leadTimeDays: v.inventory?.leadTimeDays ?? 2,
      options: v.optionValues.map((o) => ({
        optionKey: o.optionKey,
        valueSk: o.valueSk,
        valueEn: o.valueEn,
        valueDe: o.valueDe,
        valueUk: o.valueUk ?? '',
      })),
    })),
    attributes: p.attributes.map((a) => ({
      groupKey: a.groupKey,
      attrKey: a.attrKey,
      unit: a.unit ?? '',
      valueSk: a.valueSk,
      valueEn: a.valueEn,
      valueDe: a.valueDe,
      valueUk: a.valueUk ?? '',
    })),
    relations: p.relationsFrom.map((r) => ({ relatedProductId: r.relatedProductId, kind: r.kind })),
  };
  return {
    id: p.id,
    status: p.status,
    publishedAt: p.publishedAt?.toISOString() ?? null,
    updatedAt: p.updatedAt.toISOString(),
    values,
    media: p.media.map((m) => ({
      mediaId: m.mediaId,
      url: publicMediaUrl(m.media.storageKey),
      storageKey: m.media.storageKey,
      kind: m.kind,
      alt: m.media.altSk ?? '',
      hasFile: m.media.sizeBytes > 0,
      isPrimary: p.primaryMediaId === m.mediaId,
      width: m.media.width,
      height: m.media.height,
    })),
    documents: p.documents.map((d) => ({
      kind: d.kind,
      locale: d.locale,
      url: publicMediaUrl(d.media.storageKey),
      hasFile: d.media.sizeBytes > 0,
      storageKey: d.media.storageKey,
    })),
    relationNames: Object.fromEntries(
      p.relationsFrom.map((r) => [
        r.relatedProductId,
        r.relatedProduct.translations[0]?.name ?? r.relatedProduct.sku,
      ]),
    ),
  };
}

export async function getEditorOptions(): Promise<{
  products: Array<{ id: string; label: string }>;
}> {
  const products = await prisma.product.findMany({
    where: { status: { not: 'ARCHIVED' } },
    include: { translations: { where: { locale: 'SK' } } },
    orderBy: { sku: 'asc' },
    take: 500,
  });
  return {
    products: products.map((p) => ({
      id: p.id,
      label: `${p.translations[0]?.name ?? p.sku} (${p.sku})`,
    })),
  };
}
