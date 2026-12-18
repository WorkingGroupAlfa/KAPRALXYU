import type {
  EnergyClass,
  FulfillmentKind,
  ProductRelationKind,
  ProductType,
  StockPolicy,
} from '@prisma/client';

/**
 * Per-locale text. EN/DE/UK marked with REVIEW comments where a native check is advisable.
 * `uk` is optional: pure data values (units, model codes) are identical across languages and
 * fall back to the English string when the seed writes the UK row.
 */
export interface L10n {
  sk: string;
  en: string;
  de: string;
  uk?: string;
}

export interface SeedCategory {
  slug: string;
  parentSlug?: string;
  sortOrder: number;
  iconKey?: string;
  thermalPosition?: number;
  translations: Record<
    'sk' | 'en' | 'de' | 'uk',
    {
      name: string;
      slug: string;
      h1?: string;
      metaTitle?: string;
      metaDescription?: string;
      introHtml?: string;
      seoFooterHtml?: string;
    }
  >;
  faq?: Array<{ question: L10n; answer: L10n }>;
}

export interface SeedBrand {
  slug: string;
  websiteUrl: string;
  warrantyMonthsDefault: number;
  /** GPSR: manufacturer and (when outside the EU) the EU responsible person. */
  manufacturerName?: string;
  manufacturerAddress?: string;
  manufacturerEmail?: string;
  euResponsibleName?: string;
  euResponsibleAddress?: string;
  euResponsibleEmail?: string;
  translations: Record<'sk' | 'en' | 'de' | 'uk', { name: string; description: string }>;
}

export interface SeedAttribute {
  groupKey:
    'power' | 'efficiency' | 'noise' | 'refrigerant' | 'dimensions' | 'features' | 'general';
  attrKey: string;
  unit?: string;
  value: L10n | string | number;
}

export interface SeedVariant {
  sku: string;
  priceCents: number;
  compareAtPriceCents?: number;
  costCents?: number;
  vatRateBp?: number;
  recyclingFeeCents?: number;
  barcode?: string;
  isDefault?: boolean;
  options?: Array<{ optionKey: string; value: L10n }>;
  inventory: { quantityOnHand: number; reorderPoint?: number; leadTimeDays?: number };
}

export interface SeedProduct {
  sku: string;
  type: ProductType;
  brandSlug?: string;
  categorySlug: string;
  fulfillmentKind: FulfillmentKind;
  stockPolicy?: StockPolicy;
  warrantyMonths: number;
  requiresCertifiedInstall: boolean;
  isFeatured?: boolean;
  weightGrams?: number;
  dimensionsMm?: { length: number; width: number; height: number };
  energy?: {
    cooling?: EnergyClass;
    heating?: EnergyClass;
    scaleTop: EnergyClass;
    scaleBottom: EnergyClass;
    seer?: number;
    scop?: number;
  };
  capacity?: { coolingKw?: number; heatingKw?: number; areaMinM2?: number; areaMaxM2?: number };
  noise?: { indoorDb?: number; outdoorDb?: number };
  refrigerant?: { type: string; chargeKg: number; gwp: number };
  operatingTemp?: { minC: number; maxC: number };
  isInverter?: boolean;
  hasWifi?: boolean;
  translations: Record<
    'sk' | 'en' | 'de' | 'uk',
    {
      name: string;
      slug: string;
      shortDescription: string;
      descriptionHtml: string;
      metaTitle: string;
      metaDescription: string;
      uspBullets: string[];
    }
  >;
  attributes: SeedAttribute[];
  variants: SeedVariant[];
  relations?: Array<{ sku: string; kind: ProductRelationKind }>;
  /** Which compliance documents exist for this product (media rows are created as placeholders). */
  documents?: Array<'ENERGY_LABEL' | 'DATASHEET' | 'DECLARATION_CONFORMITY' | 'MANUAL'>;
  media: {
    main: {
      alt: L10n;
      /** A real image served from apps/web/public (path starting with "/"); placeholder when absent. */
      image?: { src: string; mimeType: string; width: number; height: number; sizeBytes: number };
    };
    gallery?: number;
    /** Further real views of the product, after the main image. */
    galleryImages?: Array<{ src: string; mimeType: string; width: number; height: number; sizeBytes: number }>;
  };
}
