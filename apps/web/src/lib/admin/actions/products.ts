'use server';

import { revalidateTag } from 'next/cache';
import { z } from 'zod';
import type { FulfillmentKind, ProductStatus, ProductType, StockPolicy } from '@karpan/db';
import { type Prisma, prisma } from '@/lib/db';
import { cacheTags } from '@/lib/cache';
import { audit, diffOf } from '../audit';
import { can } from '../permissions';
import { productFormSchema } from '../schemas/product';
import { assertAdmin } from '../session';
import { energyLabelCategoryIds } from '../queries/products';
import { LOCALES as SHARED_LOCALES, toDbLocale } from '@karpan/shared';

/**
 * Product mutations. Every action: permission check → validation → transaction → AuditLog →
 * point revalidation of the storefront (product:{id}, category:{id}, products).
 */

export type ActionResult<T = undefined> =
  { ok: true; data: T } | { ok: false; code: string; message?: string };

/** Every price change is recorded for the 30-day lowest-price disclosure (§ 7 Act 108/2024). */
async function recordPrice(
  tx: Prisma.TransactionClient,
  variantId: string,
  priceCents: number,
): Promise<void> {
  await tx.priceHistory.create({ data: { variantId, priceCents } });
}

function revalidateProduct(productId: string, categoryIds: string[] = []): void {
  revalidateTag(cacheTags.product(productId));
  revalidateTag(cacheTags.products);
  for (const c of categoryIds) revalidateTag(cacheTags.category(c));
}

// ---------------------------------------------------------------------------------------------
// Inline edits (products table, stock screen)
// ---------------------------------------------------------------------------------------------

const priceSchema = z.object({
  variantId: z.string().min(1),
  priceCents: z.number().int().min(0).max(100_000_000),
  compareAtPriceCents: z.number().int().min(0).max(100_000_000).nullable().optional(),
});

export async function updateVariantPrice(
  raw: z.input<typeof priceSchema>,
): Promise<ActionResult<{ priceCents: number }>> {
  const session = await assertAdmin('products.price');
  const parsed = priceSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, code: 'INVALID_INPUT' };
  const variant = await prisma.productVariant.findUnique({
    where: { id: parsed.data.variantId },
    select: {
      id: true,
      priceCents: true,
      compareAtPriceCents: true,
      productId: true,
      product: { select: { categoryId: true } },
    },
  });
  if (!variant) return { ok: false, code: 'NOT_FOUND' };
  const data: Prisma.ProductVariantUpdateInput = { priceCents: parsed.data.priceCents };
  if (parsed.data.compareAtPriceCents !== undefined)
    data.compareAtPriceCents = parsed.data.compareAtPriceCents;
  await prisma.$transaction(async (tx) => {
    await tx.productVariant.update({ where: { id: variant.id }, data });
    if (variant.priceCents !== parsed.data.priceCents)
      await recordPrice(tx, variant.id, parsed.data.priceCents);
    await tx.product.update({ where: { id: variant.productId }, data: { updatedAt: new Date() } });
    await audit(
      session,
      'PRICE_CHANGED',
      'ProductVariant',
      variant.id,
      diffOf(
        { priceCents: variant.priceCents, compareAtPriceCents: variant.compareAtPriceCents },
        {
          priceCents: parsed.data.priceCents,
          ...(parsed.data.compareAtPriceCents !== undefined
            ? { compareAtPriceCents: parsed.data.compareAtPriceCents }
            : {}),
        },
      ),
      tx,
    );
  });
  revalidateProduct(variant.productId, [variant.product.categoryId]);
  return { ok: true, data: { priceCents: parsed.data.priceCents } };
}

const stockSchema = z.object({
  variantId: z.string().min(1),
  quantityOnHand: z.number().int().min(0).max(1_000_000),
  note: z.string().max(200).optional(),
  reason: z.enum(['MANUAL', 'RECEIPT', 'CORRECTION', 'RETURN']).default('MANUAL'),
});

/** Sets the absolute on-hand quantity and records the delta as an InventoryMovement. */
export async function setStock(
  raw: z.input<typeof stockSchema>,
): Promise<ActionResult<{ quantityOnHand: number; delta: number }>> {
  const session = await assertAdmin('stock.edit');
  const parsed = stockSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, code: 'INVALID_INPUT' };
  const variant = await prisma.productVariant.findUnique({
    where: { id: parsed.data.variantId },
    include: { inventory: true, product: { select: { categoryId: true } } },
  });
  if (!variant) return { ok: false, code: 'NOT_FOUND' };
  const before = variant.inventory?.quantityOnHand ?? 0;
  const delta = parsed.data.quantityOnHand - before;
  await prisma.$transaction(async (tx) => {
    await tx.inventory.upsert({
      where: { variantId: variant.id },
      create: { variantId: variant.id, quantityOnHand: parsed.data.quantityOnHand },
      update: { quantityOnHand: parsed.data.quantityOnHand },
    });
    if (delta !== 0)
      await tx.inventoryMovement.create({
        data: {
          variantId: variant.id,
          delta,
          reason: parsed.data.reason,
          adminUserId: session.id,
          note: parsed.data.note,
        },
      });
    await audit(
      session,
      'STOCK_CHANGED',
      'ProductVariant',
      variant.id,
      { from: before, to: parsed.data.quantityOnHand, delta, reason: parsed.data.reason },
      tx,
    );
  });
  revalidateProduct(variant.productId, [variant.product.categoryId]);
  return { ok: true, data: { quantityOnHand: parsed.data.quantityOnHand, delta } };
}

const reorderSchema = z.object({
  variantId: z.string().min(1),
  reorderPoint: z.number().int().min(0).max(100_000),
  leadTimeDays: z.number().int().min(0).max(365).optional(),
});

export async function setReorderPoint(raw: z.input<typeof reorderSchema>): Promise<ActionResult> {
  const session = await assertAdmin('stock.edit');
  const parsed = reorderSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, code: 'INVALID_INPUT' };
  await prisma.inventory.upsert({
    where: { variantId: parsed.data.variantId },
    create: {
      variantId: parsed.data.variantId,
      reorderPoint: parsed.data.reorderPoint,
      leadTimeDays: parsed.data.leadTimeDays ?? 2,
    },
    update: {
      reorderPoint: parsed.data.reorderPoint,
      ...(parsed.data.leadTimeDays !== undefined ? { leadTimeDays: parsed.data.leadTimeDays } : {}),
    },
  });
  await audit(
    session,
    'REORDER_POINT_CHANGED',
    'ProductVariant',
    parsed.data.variantId,
    parsed.data,
  );
  return { ok: true, data: undefined };
}

// ---------------------------------------------------------------------------------------------
// Status / publish validation
// ---------------------------------------------------------------------------------------------

export interface PublishCheck {
  ok: boolean;
  blockers: string[]; // must be fixed before ACTIVE
  warnings: string[]; // shown, do not block
}

/** Blockers: SK translation, price, energy label + product fiche for labelled categories. Warnings: missing EN/DE, no image. */
export async function checkPublishable(productId: string): Promise<PublishCheck> {
  await assertAdmin('products.view');
  const p = await prisma.product.findUnique({
    where: { id: productId },
    include: { translations: true, variants: true, documents: true, media: true },
  });
  if (!p) return { ok: false, blockers: ['Товар не найден.'], warnings: [] };
  const blockers: string[] = [];
  const warnings: string[] = [];
  const sk = p.translations.find((t) => t.locale === 'SK');
  if (!sk || !sk.name || !sk.slug) blockers.push('Не заполнено словацкое название или slug.');
  if (p.variants.length === 0) blockers.push('У товара нет ни одного варианта с ценой.');
  if (p.variants.some((v) => v.priceCents <= 0))
    blockers.push('У одного из вариантов нулевая цена.');
  const labelCats = await energyLabelCategoryIds();
  if (p.type === 'PHYSICAL' && labelCats.has(p.categoryId)) {
    if (!p.documents.some((d) => d.kind === 'ENERGY_LABEL'))
      blockers.push(
        'Нет энергетической этикетки (документ ENERGY_LABEL) — без неё товар этой категории нельзя продавать дистанционно.',
      );
    if (!p.documents.some((d) => d.kind === 'DATASHEET'))
      blockers.push('Нет информационного листа изделия (документ DATASHEET).');
    if (!p.energyClassCooling && !p.energyClassHeating)
      blockers.push('Заполните класс энергоэффективности.');
  }
  if (!p.translations.some((t) => t.locale === 'EN')) warnings.push('Нет английского перевода.');
  if (!p.translations.some((t) => t.locale === 'DE')) warnings.push('Нет немецкого перевода.');
  if (!p.primaryMediaId && p.media.length === 0) warnings.push('У товара нет фотографии.');
  if (!sk?.metaDescription) warnings.push('Нет SK meta description.');
  return { ok: blockers.length === 0, blockers, warnings };
}

export async function setProductStatus(
  productId: string,
  status: ProductStatus,
): Promise<ActionResult<PublishCheck | undefined>> {
  const session = await assertAdmin('products.edit');
  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: { id: true, status: true, categoryId: true, publishedAt: true },
  });
  if (!product) return { ok: false, code: 'NOT_FOUND' };
  if (status === 'ACTIVE') {
    const check = await checkPublishable(productId);
    if (!check.ok) return { ok: false, code: 'NOT_PUBLISHABLE', message: check.blockers.join(' ') };
  }
  await prisma.$transaction(async (tx) => {
    await tx.product.update({
      where: { id: productId },
      // publishedAt = first publication date (kept on re-publish so sitemap/feeds stay stable)
      data: {
        status,
        ...(status === 'ACTIVE' && !product.publishedAt ? { publishedAt: new Date() } : {}),
      },
    });
    await audit(
      session,
      'PRODUCT_STATUS_CHANGED',
      'Product',
      productId,
      { from: product.status, to: status },
      tx,
    );
  });
  revalidateProduct(productId, [product.categoryId]);
  return { ok: true, data: undefined };
}

// ---------------------------------------------------------------------------------------------
// Bulk actions
// ---------------------------------------------------------------------------------------------

const bulkSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('price_percent'),
    ids: z.array(z.string()).min(1).max(500),
    percent: z.number().min(-90).max(500),
  }),
  z.object({
    kind: z.literal('status'),
    ids: z.array(z.string()).min(1).max(500),
    status: z.enum(['DRAFT', 'ACTIVE', 'ARCHIVED']),
  }),
  z.object({
    kind: z.literal('category'),
    ids: z.array(z.string()).min(1).max(500),
    categoryId: z.string().min(1),
  }),
]);

export async function bulkProducts(
  raw: z.input<typeof bulkSchema>,
): Promise<ActionResult<{ affected: number; skipped: string[] }>> {
  const parsed = bulkSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, code: 'INVALID_INPUT' };
  const input = parsed.data;
  const session = await assertAdmin(
    input.kind === 'price_percent' ? 'products.price' : 'products.edit',
  );
  const skipped: string[] = [];
  let affected = 0;
  const touchedCategories = new Set<string>();

  if (input.kind === 'price_percent') {
    const variants = await prisma.productVariant.findMany({
      where: { productId: { in: input.ids } },
    });
    await prisma.$transaction(async (tx) => {
      for (const v of variants) {
        const next = Math.max(0, Math.round((v.priceCents * (100 + input.percent)) / 100));
        await tx.productVariant.update({ where: { id: v.id }, data: { priceCents: next } });
        if (next !== v.priceCents) await recordPrice(tx, v.id, next);
        await audit(
          session,
          'PRICE_CHANGED',
          'ProductVariant',
          v.id,
          { from: v.priceCents, to: next, bulkPercent: input.percent },
          tx,
        );
        affected += 1;
      }
    });
  } else if (input.kind === 'status') {
    for (const id of input.ids) {
      const r = await setProductStatus(id, input.status);
      if (r.ok) affected += 1;
      else skipped.push(id);
    }
  } else {
    await prisma.$transaction(async (tx) => {
      for (const id of input.ids) {
        const before = await tx.product.findUnique({ where: { id }, select: { categoryId: true } });
        if (!before) continue;
        touchedCategories.add(before.categoryId);
        touchedCategories.add(input.categoryId);
        await tx.product.update({ where: { id }, data: { categoryId: input.categoryId } });
        await audit(
          session,
          'PRODUCT_CATEGORY_CHANGED',
          'Product',
          id,
          { from: before.categoryId, to: input.categoryId },
          tx,
        );
        affected += 1;
      }
    });
  }
  if (input.kind !== 'category') {
    // Price/status changes affect the listings of every category the products belong to.
    const rows = await prisma.product.findMany({
      where: { id: { in: input.ids } },
      select: { categoryId: true },
    });
    for (const r of rows) touchedCategories.add(r.categoryId);
  }
  for (const id of input.ids) revalidateProduct(id, [...touchedCategories]);
  revalidateTag(cacheTags.categories);
  return { ok: true, data: { affected, skipped } };
}

// ---------------------------------------------------------------------------------------------
// Product form (create / update)
// ---------------------------------------------------------------------------------------------

const LOCALES = SHARED_LOCALES;
const toDb = (l: (typeof LOCALES)[number]) => toDbLocale(l);

/** Creates or updates a product with all tabs in one transaction. Inventory quantities are NOT touched here (stock screen). */
export async function saveProduct(
  productId: string | null,
  raw: unknown,
): Promise<ActionResult<{ id: string }>> {
  const session = await assertAdmin('products.edit');
  const parsed = productFormSchema.safeParse(raw);
  if (!parsed.success)
    return {
      ok: false,
      code: 'INVALID_INPUT',
      message: parsed.error.issues
        .map((i) => `${i.path.join('.')}: ${i.message}`)
        .slice(0, 5)
        .join('; '),
    };
  const v = parsed.data;
  // Price/cost fields require the price capability; CONTENT role may still edit everything else.
  const canPrice = can(session.role, 'products.price');

  const base = {
    sku: v.sku,
    type: v.type as ProductType,
    categoryId: v.categoryId,
    brandId: v.brandId,
    fulfillmentKind: v.fulfillmentKind as FulfillmentKind,
    stockPolicy: v.stockPolicy as StockPolicy,
    warrantyMonths: v.warrantyMonths,
    requiresCertifiedInstall: v.requiresCertifiedInstall,
    isFeatured: v.isFeatured,
    weightGrams: v.weightGrams,
    lengthMm: v.lengthMm,
    widthMm: v.widthMm,
    heightMm: v.heightMm,
    energyClassCooling: v.energyClassCooling,
    energyClassHeating: v.energyClassHeating,
    energyScaleTop: v.energyScaleTop,
    energyScaleBottom: v.energyScaleBottom,
    seer: v.seer,
    scop: v.scop,
    coolingCapacityKw: v.coolingCapacityKw,
    heatingCapacityKw: v.heatingCapacityKw,
    noiseIndoorDb: v.noiseIndoorDb,
    noiseOutdoorDb: v.noiseOutdoorDb,
    refrigerantType: v.refrigerantType,
    refrigerantChargeKg: v.refrigerantChargeKg,
    refrigerantGwp: v.refrigerantGwp,
    operatingTempMinC: v.operatingTempMinC,
    operatingTempMaxC: v.operatingTempMaxC,
    recommendedAreaMinM2: v.recommendedAreaMinM2,
    recommendedAreaMaxM2: v.recommendedAreaMaxM2,
    isInverter: v.isInverter,
    hasWifi: v.hasWifi,
  } satisfies Omit<Prisma.ProductUncheckedCreateInput, 'id'>;

  let previousCategoryId: string | null = null;
  try {
    const id = await prisma.$transaction(async (tx) => {
      const before = productId
        ? await tx.product.findUnique({ where: { id: productId }, include: { variants: true } })
        : null;
      if (productId && !before) throw new Error('NOT_FOUND');
      previousCategoryId = before?.categoryId ?? null;
      const product = productId
        ? await tx.product.update({ where: { id: productId }, data: base })
        : await tx.product.create({ data: { ...base, status: 'DRAFT' } });

      for (const l of LOCALES) {
        const t = v.translations[l];
        if (!t.name && !t.slug) {
          await tx.productTranslation.deleteMany({
            where: { productId: product.id, locale: toDb(l) },
          });
          continue;
        }
        if (!t.name || !t.slug) throw new Error(`TRANSLATION_INCOMPLETE:${l}`);
        await tx.productTranslation.upsert({
          where: { productId_locale: { productId: product.id, locale: toDb(l) } },
          create: { productId: product.id, locale: toDb(l), ...t },
          update: t,
        });
      }

      const keepIds: string[] = [];
      for (const variant of v.variants) {
        const existing = variant.id ? before?.variants.find((x) => x.id === variant.id) : undefined;
        const priceData =
          canPrice || !existing
            ? {
                priceCents: variant.priceCents,
                compareAtPriceCents: variant.compareAtPriceCents,
                costCents: variant.costCents,
              }
            : {};
        const row = existing
          ? await tx.productVariant.update({
              where: { id: existing.id },
              data: {
                sku: variant.sku,
                vatRateBp: variant.vatRateBp,
                recyclingFeeCents: variant.recyclingFeeCents,
                barcode: variant.barcode,
                isDefault: variant.isDefault,
                ...priceData,
              },
            })
          : await tx.productVariant.create({
              data: {
                productId: product.id,
                sku: variant.sku,
                vatRateBp: variant.vatRateBp,
                recyclingFeeCents: variant.recyclingFeeCents,
                barcode: variant.barcode,
                isDefault: variant.isDefault,
                priceCents: variant.priceCents,
                compareAtPriceCents: variant.compareAtPriceCents,
                costCents: variant.costCents,
              },
            });
        keepIds.push(row.id);
        if (!existing || (canPrice && existing.priceCents !== variant.priceCents))
          await recordPrice(tx, row.id, variant.priceCents);
        if (existing && canPrice && existing.priceCents !== variant.priceCents)
          await audit(
            session,
            'PRICE_CHANGED',
            'ProductVariant',
            row.id,
            { from: existing.priceCents, to: variant.priceCents },
            tx,
          );
        await tx.inventory.upsert({
          where: { variantId: row.id },
          create: {
            variantId: row.id,
            reorderPoint: variant.reorderPoint,
            leadTimeDays: variant.leadTimeDays,
          },
          update: { reorderPoint: variant.reorderPoint, leadTimeDays: variant.leadTimeDays },
        });
        await tx.variantOptionValue.deleteMany({ where: { variantId: row.id } });
        if (variant.options.length)
          await tx.variantOptionValue.createMany({
            data: variant.options.map((o) => ({ variantId: row.id, ...o })),
          });
      }
      // Variants removed in the form are deleted only if never ordered (else archived by keeping them).
      const removable = (before?.variants ?? []).filter((x) => !keepIds.includes(x.id));
      for (const r of removable) {
        const used = await tx.orderItem.count({ where: { variantId: r.id } });
        if (used === 0) await tx.productVariant.delete({ where: { id: r.id } });
      }

      await tx.productAttribute.deleteMany({ where: { productId: product.id } });
      if (v.attributes.length)
        await tx.productAttribute.createMany({
          data: v.attributes.map((a, i) => ({ productId: product.id, ...a, sortOrder: i })),
        });

      await tx.productRelation.deleteMany({ where: { productId: product.id } });
      if (v.relations.length)
        await tx.productRelation.createMany({
          data: v.relations.map((r, i) => ({
            productId: product.id,
            relatedProductId: r.relatedProductId,
            kind: r.kind,
            sortOrder: i,
          })),
          skipDuplicates: true,
        });

      await audit(
        session,
        productId ? 'PRODUCT_UPDATED' : 'PRODUCT_CREATED',
        'Product',
        product.id,
        before
          ? diffOf(
              before as unknown as Record<string, unknown>,
              base as unknown as Record<string, unknown>,
            )
          : { sku: v.sku },
        tx,
      );
      return product.id;
    });
    revalidateProduct(id, [v.categoryId, ...(previousCategoryId ? [previousCategoryId] : [])]);
    revalidateTag(cacheTags.categories);
    return { ok: true, data: { id } };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'ERROR';
    if (message.startsWith('TRANSLATION_INCOMPLETE'))
      return {
        ok: false,
        code: 'TRANSLATION_INCOMPLETE',
        message: `Перевод ${message.split(':')[1]}: заполните и название, и slug (либо оставьте оба пустыми).`,
      };
    if (message.includes('Unique constraint'))
      return { ok: false, code: 'DUPLICATE', message: 'SKU или slug уже существует.' };
    if (message === 'NOT_FOUND') return { ok: false, code: 'NOT_FOUND' };
    throw error;
  }
}

/** Irreversible: only DRAFT products that were never ordered can be deleted; others get ARCHIVED. */
export async function deleteProduct(
  productId: string,
  confirmSku: string,
): Promise<ActionResult<{ mode: 'deleted' | 'archived' }>> {
  const session = await assertAdmin('products.edit');
  const product = await prisma.product.findUnique({
    where: { id: productId },
    include: { variants: { select: { id: true } } },
  });
  if (!product) return { ok: false, code: 'NOT_FOUND' };
  if (product.sku !== confirmSku)
    return { ok: false, code: 'CONFIRM_MISMATCH', message: 'Введённый SKU не совпадает.' };
  const ordered = await prisma.orderItem.count({
    where: { variantId: { in: product.variants.map((v) => v.id) } },
  });
  if (ordered > 0 || product.status !== 'DRAFT') {
    await prisma.product.update({ where: { id: productId }, data: { status: 'ARCHIVED' } });
    await audit(session, 'PRODUCT_ARCHIVED', 'Product', productId, { sku: product.sku });
    revalidateProduct(productId, [product.categoryId]);
    return { ok: true, data: { mode: 'archived' } };
  }
  await prisma.product.delete({ where: { id: productId } });
  await audit(session, 'PRODUCT_DELETED', 'Product', productId, { sku: product.sku });
  revalidateProduct(productId, [product.categoryId]);
  return { ok: true, data: { mode: 'deleted' } };
}
