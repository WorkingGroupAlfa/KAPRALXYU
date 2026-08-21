import { z } from 'zod';
import type { EnergyClass } from '@karpan/db';
import { sanitizeHtml } from '@/lib/html/sanitize';

/** Product form contract shared by the admin form (client) and saveProduct (server). */
const optionalNumber = z
  .union([z.number(), z.nan(), z.null(), z.literal('')])
  .transform((v) => (typeof v === 'number' && !Number.isNaN(v) ? v : null));
// Both helpers accept the already-transformed `null` too: the client resolver hands the parsed
// output to the Server Action, which validates the same schema again.
const optionalString = z
  .union([z.string().trim().max(500), z.null()])
  .transform((v) => (v === '' || v === null ? null : v));
const energyClass = z
  .enum(['APPP', 'APP', 'AP', 'A', 'B', 'C', 'D', 'E', 'F', 'G'])
  .or(z.literal(''))
  .or(z.null())
  .transform((v) => (v === '' || v === null ? null : (v as EnergyClass)));

const translationSchema = z.object({
  name: z.string().trim().max(200),
  slug: z
    .string()
    .trim()
    .max(200)
    .regex(/^[a-z0-9-]*$/),
  shortDescription: z.string().trim().max(500),
  descriptionHtml: z
    .string()
    .max(20_000)
    .transform((v) => sanitizeHtml(v)),
  metaTitle: z.string().trim().max(120),
  metaDescription: z.string().trim().max(320),
  uspBullets: z.array(z.string().trim().max(120)).max(8),
});

export const productFormSchema = z.object({
  sku: z.string().trim().min(2).max(60),
  type: z.enum(['PHYSICAL', 'SERVICE', 'BUNDLE']),
  categoryId: z.string().min(1),
  brandId: z.string().nullable(),
  fulfillmentKind: z.enum(['PARCEL', 'PALLET', 'PICKUP', 'SERVICE_VISIT']),
  stockPolicy: z.enum(['TRACKED', 'BACKORDER', 'ON_DEMAND']),
  warrantyMonths: z.number().int().min(0).max(240),
  requiresCertifiedInstall: z.boolean(),
  isFeatured: z.boolean(),
  weightGrams: optionalNumber,
  lengthMm: optionalNumber,
  widthMm: optionalNumber,
  heightMm: optionalNumber,
  energyClassCooling: energyClass,
  energyClassHeating: energyClass,
  energyScaleTop: energyClass,
  energyScaleBottom: energyClass,
  seer: optionalNumber,
  scop: optionalNumber,
  coolingCapacityKw: optionalNumber,
  heatingCapacityKw: optionalNumber,
  noiseIndoorDb: optionalNumber,
  noiseOutdoorDb: optionalNumber,
  refrigerantType: optionalString,
  refrigerantChargeKg: optionalNumber,
  refrigerantGwp: optionalNumber,
  operatingTempMinC: optionalNumber,
  operatingTempMaxC: optionalNumber,
  recommendedAreaMinM2: optionalNumber,
  recommendedAreaMaxM2: optionalNumber,
  isInverter: z.boolean().nullable(),
  hasWifi: z.boolean().nullable(),
  translations: z.object({
    sk: translationSchema,
    en: translationSchema,
    de: translationSchema,
    uk: translationSchema,
  }),
  variants: z
    .array(
      z.object({
        id: z.string().optional(),
        sku: z.string().trim().min(2).max(60),
        priceCents: z.number().int().min(0),
        compareAtPriceCents: optionalNumber,
        costCents: optionalNumber,
        vatRateBp: z.number().int().min(0).max(5000),
        recyclingFeeCents: optionalNumber,
        barcode: optionalString,
        isDefault: z.boolean(),
        reorderPoint: z.number().int().min(0),
        leadTimeDays: z.number().int().min(0),
        options: z.array(
          z.object({
            optionKey: z.string().trim().min(1).max(40),
            valueSk: z.string().trim().max(120),
            valueEn: z.string().trim().max(120),
            valueDe: z.string().trim().max(120),
            valueUk: z.string().trim().max(120),
          }),
        ),
      }),
    )
    .min(1),
  attributes: z.array(
    z.object({
      groupKey: z.string().trim().min(1).max(40),
      attrKey: z.string().trim().min(1).max(60),
      unit: optionalString,
      valueSk: z.string().trim().max(200),
      valueEn: z.string().trim().max(200),
      valueDe: z.string().trim().max(200),
      valueUk: z.string().trim().max(200),
    }),
  ),
  relations: z.array(
    z.object({
      relatedProductId: z.string().min(1),
      kind: z.enum(['ACCESSORY', 'REQUIRED_SERVICE', 'UPSELL', 'ALTERNATIVE']),
    }),
  ),
});

export type ProductFormValues = z.input<typeof productFormSchema>;
