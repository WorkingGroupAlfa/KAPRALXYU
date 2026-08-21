'use server';

import { revalidateTag } from 'next/cache';
import { z } from 'zod';
import type { Prisma } from '@karpan/db';
import { prisma } from '@/lib/db';
import { cacheTags } from '@/lib/cache';
import { audit } from '../audit';
import { assertAdmin } from '../session';
import type { ActionResult } from './products';

/** Settings: company identity, checkout/installation tariffs, shipping methods, VAT rates, policy version. */

const companySchema = z.object({
  legalName: z.string().trim().min(2).max(160),
  street: z.string().trim().min(1).max(160),
  postalCode: z.string().trim().min(3).max(12),
  city: z.string().trim().min(1).max(80),
  ico: z.string().trim().max(20),
  dic: z.string().trim().max(20),
  icDph: z.string().trim().max(20),
  registry: z.string().trim().max(300),
  phone: z.string().trim().max(30),
  email: z.string().trim().email().max(120),
  iban: z.string().trim().max(40),
  bic: z.string().trim().max(20),
  serviceRegion: z.string().trim().max(120).optional().default(''),
  supervisor: z.string().trim().max(400).optional().default(''),
});
export type CompanySettings = z.infer<typeof companySchema>;

export async function saveCompany(raw: unknown): Promise<ActionResult> {
  const session = await assertAdmin('settings.edit');
  const parsed = companySchema.safeParse(raw);
  if (!parsed.success)
    return {
      ok: false,
      code: 'INVALID_INPUT',
      message: parsed.error.issues.map((i) => i.path.join('.')).join(', '),
    };
  await prisma.setting.upsert({
    where: { key: 'company' },
    create: { key: 'company', value: parsed.data },
    update: { value: parsed.data },
  });
  await audit(session, 'SETTINGS_COMPANY_UPDATED', 'Setting', 'company', parsed.data);
  revalidateTag(cacheTags.settings);
  return { ok: true, data: undefined };
}

const numericSettingsSchema = z.object({
  'checkout.codFeeCents': z.number().int().min(0),
  'checkout.codMaxTotalCents': z.number().int().min(0),
  'checkout.reservationTtlMinutes': z.number().int().min(5).max(1440),
  'installation.baseCents': z.number().int().min(0),
  'installation.includedPipeLengthM': z.number().int().min(1).max(20),
  'installation.extraMetreCents': z.number().int().min(0),
  'installation.materialsCents': z.number().int().min(0),
  'installation.extraMetreMaterialCents': z.number().int().min(0),
  'installation.floorSurchargeCents': z.number().int().min(0),
  'installation.floorSurchargeFrom': z.number().int().min(0).max(20),
  'installation.condensatePumpCents': z.number().int().min(0),
});
export type NumericSettings = z.infer<typeof numericSettingsSchema>;

export async function saveNumericSettings(raw: unknown): Promise<ActionResult> {
  const session = await assertAdmin('settings.edit');
  const parsed = numericSettingsSchema.safeParse(raw);
  if (!parsed.success)
    return {
      ok: false,
      code: 'INVALID_INPUT',
      message: parsed.error.issues.map((i) => i.path.join('.')).join(', '),
    };
  await prisma.$transaction(async (tx) => {
    for (const [key, value] of Object.entries(parsed.data)) {
      await tx.setting.upsert({ where: { key }, create: { key, value }, update: { value } });
    }
    await audit(
      session,
      'SETTINGS_UPDATED',
      'Setting',
      'checkout+installation',
      parsed.data as Record<string, unknown>,
      tx,
    );
  });
  revalidateTag(cacheTags.settings);
  return { ok: true, data: undefined };
}

export async function savePolicyVersion(version: string): Promise<ActionResult> {
  const session = await assertAdmin('settings.edit');
  const v = z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}(-\d{2})?$/)
    .safeParse(version);
  if (!v.success)
    return {
      ok: false,
      code: 'INVALID_INPUT',
      message: 'Формат версии: ГГГГ-ММ или ГГГГ-ММ-ДД.',
    };
  await prisma.setting.upsert({
    where: { key: 'policy.version' },
    create: { key: 'policy.version', value: v.data },
    update: { value: v.data },
  });
  await audit(session, 'POLICY_VERSION_CHANGED', 'Setting', 'policy.version', { version: v.data });
  revalidateTag(cacheTags.settings);
  return { ok: true, data: undefined };
}

const shippingSchema = z.object({
  id: z.string().min(1),
  nameSk: z.string().trim().min(1).max(120),
  nameEn: z.string().trim().min(1).max(120),
  nameDe: z.string().trim().min(1).max(120),
  nameUk: z.string().trim().min(1).max(120),
  descriptionSk: z.string().trim().max(300),
  descriptionEn: z.string().trim().max(300),
  descriptionDe: z.string().trim().max(300),
  descriptionUk: z.string().trim().max(300),
  freeAboveCents: z.number().int().min(0).nullable(),
  minLeadDays: z.number().int().min(0).max(60),
  maxLeadDays: z.number().int().min(0).max(120),
  isActive: z.boolean(),
  sortOrder: z.number().int().min(0),
  rates: z
    .array(
      z.object({
        maxWeightGrams: z.number().int().min(1).nullable(),
        priceCents: z.number().int().min(0),
      }),
    )
    .min(1),
});

export async function saveShippingMethod(raw: unknown): Promise<ActionResult> {
  const session = await assertAdmin('settings.edit');
  const parsed = shippingSchema.safeParse(raw);
  if (!parsed.success)
    return {
      ok: false,
      code: 'INVALID_INPUT',
      message: parsed.error.issues.map((i) => i.path.join('.')).join(', '),
    };
  const { id, rates, ...data } = parsed.data;
  await prisma.$transaction(async (tx) => {
    await tx.shippingMethod.update({ where: { id }, data });
    // The admin form edits SK rates only; rates for other countries (future OSS) are left untouched.
    await tx.shippingRate.deleteMany({ where: { shippingMethodId: id, countryCode: 'SK' } });
    await tx.shippingRate.createMany({
      data: rates.map((r) => ({
        shippingMethodId: id,
        countryCode: 'SK',
        maxWeightGrams: r.maxWeightGrams,
        priceCents: r.priceCents,
      })),
    });
    await audit(
      session,
      'SHIPPING_METHOD_UPDATED',
      'ShippingMethod',
      id,
      { ...data, rates } as Record<string, unknown>,
      tx,
    );
  });
  revalidateTag(cacheTags.settings);
  return { ok: true, data: undefined };
}

const vatSchema = z.object({
  countryCode: z.string().length(2).toUpperCase(),
  kind: z.enum(['STANDARD', 'REDUCED', 'SUPER_REDUCED', 'ZERO']),
  rateBp: z.number().int().min(0).max(5000),
  validFrom: z.string(),
});

export async function saveVatRate(raw: unknown): Promise<ActionResult> {
  const session = await assertAdmin('settings.edit');
  const parsed = vatSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, code: 'INVALID_INPUT' };
  const d = parsed.data;
  const validFrom = new Date(d.validFrom);
  await prisma.vatRate.upsert({
    where: { countryCode_kind_validFrom: { countryCode: d.countryCode, kind: d.kind, validFrom } },
    create: { countryCode: d.countryCode, kind: d.kind, rateBp: d.rateBp, validFrom },
    update: { rateBp: d.rateBp },
  });
  // Prices on product/category pages and the checkout VAT split depend on the rate table.
  revalidateTag(cacheTags.settings);
  revalidateTag(cacheTags.products);
  revalidateTag(cacheTags.categories);
  await audit(
    session,
    'VAT_RATE_SAVED',
    'VatRate',
    `${d.countryCode}:${d.kind}`,
    d as unknown as Prisma.InputJsonObject,
  );
  return { ok: true, data: undefined };
}
