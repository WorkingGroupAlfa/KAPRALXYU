import 'server-only';
import { unstable_cache } from 'next/cache';
import { toDbLocale, type AppLocale } from '@karpan/shared';
import type { EnergyClass } from '@karpan/db';
import { prisma } from '@/lib/db';
import { cacheTags, REVALIDATE_SECONDS } from '@/lib/cache';
import { productHref } from '@/lib/catalog/products';
import { flattenTree, getCategoryTree } from '@/lib/catalog/tree';
import { loadShippingMethods } from '@/lib/checkout/shipping';
import { publicMediaUrl } from '@/lib/storage/s3';
import { siteUrl } from '@/lib/site';

/**
 * One normalised product feed row per default variant of every ACTIVE physical product, in the
 * requested locale. Consumed by the Google Merchant Center, Heureka and Pricemania feed routes.
 * Prices are gross (EUR); shipping is the cheapest matching tariff for the product weight.
 */
export interface FeedRow {
  id: string; // SKU of the default variant
  groupId: string; // product id (item_group_id)
  title: string;
  description: string;
  url: string;
  imageUrl: string | null;
  priceCents: number;
  compareAtCents: number | null;
  brand: string | null;
  gtin: string | null;
  mpn: string;
  categoryPath: string; // "Klimatizácie > Nástenné"
  availability: 'in_stock' | 'out_of_stock' | 'backorder';
  leadTimeDays: number;
  energyClass: EnergyClass | null;
  energyScaleTop: EnergyClass | null;
  energyScaleBottom: EnergyClass | null;
  shippingCents: number | null;
  weightGrams: number | null;
  params: Array<{ name: string; value: string }>;
  updatedAt: Date;
}

const ENERGY_LABEL: Record<EnergyClass, string> = {
  APPP: 'A+++',
  APP: 'A++',
  AP: 'A+',
  A: 'A',
  B: 'B',
  C: 'C',
  D: 'D',
  E: 'E',
  F: 'F',
  G: 'G',
};

export function energyLabel(c: EnergyClass | null): string | null {
  return c ? ENERGY_LABEL[c] : null;
}

/** GTIN sanity: 8/12/13/14 digits with a valid mod-10 check digit. */
export function isValidGtin(raw: string | null | undefined): raw is string {
  if (!raw) return false;
  const s = raw.replace(/\s|-/g, '');
  if (!/^\d{8}$|^\d{12,14}$/.test(s)) return false;
  const digits = s.split('').map(Number);
  const check = digits.pop() ?? 0;
  const sum = digits.reverse().reduce((acc, d, i) => acc + d * (i % 2 === 0 ? 3 : 1), 0);
  return (10 - (sum % 10)) % 10 === check;
}

function stripHtml(html: string | null | undefined): string {
  return (html ?? '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export const loadFeedRows = (locale: AppLocale) =>
  unstable_cache(
    async (): Promise<FeedRow[]> => {
      const dbLocale = toDbLocale(locale);
      const [rows, tree, methods] = await Promise.all([
        prisma.product.findMany({
          where: { status: 'ACTIVE', type: 'PHYSICAL' },
          include: {
            translations: { where: { locale: dbLocale } },
            brand: { include: { translations: { where: { locale: dbLocale } } } },
            primaryMedia: true,
            variants: { include: { inventory: true }, orderBy: { isDefault: 'desc' } },
            attributes: { orderBy: { sortOrder: 'asc' }, take: 8 },
          },
          orderBy: { updatedAt: 'desc' },
        }),
        getCategoryTree(),
        loadShippingMethods(),
      ]);
      const nodes = new Map(flattenTree(tree).map((n) => [n.id, n]));
      const categoryPathOf = (id: string): string => {
        const names: string[] = [];
        let cur = nodes.get(id);
        while (cur) {
          names.unshift(cur.translations[locale]?.name ?? cur.key);
          cur = cur.parentId ? nodes.get(cur.parentId) : undefined;
        }
        return names.join(' > ');
      };
      const shippingFor = (
        kind: string,
        weightGrams: number | null,
        priceCents: number,
      ): number | null => {
        const wanted = kind === 'PALLET' ? 'PALLET' : 'PARCEL';
        const method = methods.find((m) => m.fulfillmentKind === wanted && m.isActive);
        if (!method) return null;
        if (method.freeAboveCents !== null && priceCents >= method.freeAboveCents) return 0;
        const tiers = [...method.rates].sort(
          (a, b) => (a.maxWeightGrams ?? Infinity) - (b.maxWeightGrams ?? Infinity),
        );
        const tier =
          tiers.find((r) => r.maxWeightGrams === null || (weightGrams ?? 0) <= r.maxWeightGrams) ??
          tiers[tiers.length - 1];
        return tier?.priceCents ?? null;
      };

      const out: FeedRow[] = [];
      for (const p of rows) {
        const t = p.translations[0];
        const v = p.variants[0];
        if (!t || !v) continue;
        const inv = v.inventory;
        const available = Math.max(0, (inv?.quantityOnHand ?? 0) - (inv?.quantityReserved ?? 0));
        const availability: FeedRow['availability'] =
          available > 0 ? 'in_stock' : p.stockPolicy === 'TRACKED' ? 'out_of_stock' : 'backorder';
        const params: FeedRow['params'] = [];
        const cooling = p.coolingCapacityKw ? Number(p.coolingCapacityKw) : null;
        const heating = p.heatingCapacityKw ? Number(p.heatingCapacityKw) : null;
        if (cooling)
          params.push({
            name:
              locale === 'sk'
                ? 'Chladiaci výkon'
                : locale === 'de'
                  ? 'Kühlleistung'
                  : 'Cooling capacity',
            value: `${cooling} kW`,
          });
        if (heating)
          params.push({
            name:
              locale === 'sk'
                ? 'Vykurovací výkon'
                : locale === 'de'
                  ? 'Heizleistung'
                  : 'Heating capacity',
            value: `${heating} kW`,
          });
        if (p.seer) params.push({ name: 'SEER', value: String(p.seer) });
        if (p.scop) params.push({ name: 'SCOP', value: String(p.scop) });
        if (p.refrigerantType)
          params.push({
            name: { sk: 'Chladivo', de: 'Kältemittel', uk: 'Холодоагент', en: 'Refrigerant' }[
              locale
            ],
            value: p.refrigerantType,
          });
        for (const a of p.attributes) {
          const value = { sk: a.valueSk, de: a.valueDe, uk: a.valueUk || a.valueEn, en: a.valueEn }[
            locale
          ];
          if (value) params.push({ name: a.attrKey, value: a.unit ? `${value} ${a.unit}` : value });
        }
        out.push({
          id: v.sku,
          groupId: p.id,
          title: t.name,
          description:
            stripHtml(t.shortDescription) || stripHtml(t.descriptionHtml).slice(0, 5000) || t.name,
          url: `${siteUrl}${productHref(t.slug, locale)}`,
          imageUrl: p.primaryMedia ? publicMediaUrl(p.primaryMedia.storageKey) : null,
          priceCents: v.priceCents,
          compareAtCents:
            v.compareAtPriceCents && v.compareAtPriceCents > v.priceCents
              ? v.compareAtPriceCents
              : null,
          brand: p.brand?.translations[0]?.name ?? null,
          gtin: isValidGtin(v.barcode) ? v.barcode.replace(/\s|-/g, '') : null,
          mpn: v.sku,
          categoryPath: categoryPathOf(p.categoryId),
          availability,
          leadTimeDays: inv?.leadTimeDays ?? 2,
          energyClass: p.energyClassCooling ?? p.energyClassHeating,
          energyScaleTop: p.energyScaleTop,
          energyScaleBottom: p.energyScaleBottom,
          shippingCents: shippingFor(p.fulfillmentKind, p.weightGrams, v.priceCents),
          weightGrams: p.weightGrams,
          params,
          updatedAt: p.updatedAt,
        });
      }
      return out;
    },
    ['feed-rows', locale],
    { revalidate: REVALIDATE_SECONDS, tags: [cacheTags.products, cacheTags.settings] },
  )();

/** Minimal XML escaping for text nodes / attribute values. */
export function xml(text: string | number | null | undefined): string {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function euro(cents: number): string {
  return (cents / 100).toFixed(2);
}
