'use server';

import { getLocale } from 'next-intl/server';
import { z } from 'zod';
import { calculateSizing, isAppLocale, sizingInputSchema, type SizingResult } from '@karpan/shared';
import { prisma } from '@/lib/db';
import { limitAction } from '@/lib/rate-limit';
import { recommendForCapacity, type ProductCardDto } from '@/lib/catalog/products';

/**
 * Sizing calculator: computes the capacity, records the calculation (anonymous id generated
 * client-side, kept in localStorage — no cookie) and returns matching products.
 */

const inputSchema = sizingInputSchema.extend({
  anonId: z
    .string()
    .min(8)
    .max(64)
    .regex(/^[A-Za-z0-9_-]+$/),
});

export interface SizingActionResult {
  result: SizingResult;
  products: ProductCardDto[];
  total: number;
  calculationId: string;
}

export async function runSizing(
  raw: unknown,
): Promise<{ ok: true; data: SizingActionResult } | { ok: false; code: string }> {
  const parsed = inputSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, code: 'INVALID_INPUT' };
  // Each run writes a SizingSession row — cap it per IP so the table cannot be flooded.
  if (!(await limitAction('sizing', 30, 10 * 60_000)).ok)
    return { ok: false, code: 'RATE_LIMITED' };
  const { anonId, ...input } = parsed.data;
  const localeRaw = await getLocale();
  const locale = isAppLocale(localeRaw) ? localeRaw : 'sk';

  const result = calculateSizing(input);
  const { items, total } = await recommendForCapacity(
    result.matchMinKw,
    result.matchMaxKw,
    locale,
    3,
  );

  const saved = await prisma.sizingCalculation.create({
    data: {
      anonId,
      roomAreaM2: input.areaM2,
      roomType: input.roomType,
      ceilingHeightM: input.ceilingHeightM,
      orientation: input.orientation,
      insulationLevel: input.insulation,
      occupants: input.occupants,
      glazingArea: input.glazingAreaM2 !== undefined ? Math.round(input.glazingAreaM2) : undefined,
      resultKwCooling: result.coolingKw,
      resultKwHeating: result.heatingKw,
      recommendedProductIds: items.map((p) => p.id),
    },
    select: { id: true },
  });

  return { ok: true, data: { result, products: items, total, calculationId: saved.id } };
}
