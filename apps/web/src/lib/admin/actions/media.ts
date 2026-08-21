'use server';

import { revalidateTag } from 'next/cache';
import { z } from 'zod';
import type { ProductDocumentKind, ProductMediaKind } from '@karpan/db';
import { prisma } from '@/lib/db';
import { cacheTags } from '@/lib/cache';
import { presignPut, s3Config } from '@/lib/storage/s3';
import { audit } from '../audit';
import { energyLabelCategoryIds } from '../queries/products';
import { assertAdmin } from '../session';
import type { ActionResult } from './products';
import type { DbLocale } from '@karpan/shared';

/**
 * Media flow: (1) client asks for a presigned PUT, (2) uploads directly to storage,
 * (3) registers the Media row (dimensions/blur computed in the browser) and links it to the product.
 */

const ALLOWED_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
  'application/pdf',
  // SVG deliberately excluded: inline SVG can carry scripts (stored XSS) when served from our origin.
];

const presignSchema = z.object({
  productId: z.string().min(1),
  fileName: z.string().min(1).max(200),
  contentType: z.enum(ALLOWED_TYPES as [string, ...string[]]),
  purpose: z.enum(['image', 'document']),
});

export async function presignUpload(
  raw: z.input<typeof presignSchema>,
): Promise<
  ActionResult<{ url: string; headers: Record<string, string>; storageKey: string } | null>
> {
  await assertAdmin('products.edit');
  const parsed = presignSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, code: 'INVALID_INPUT' };
  if (!s3Config())
    return {
      ok: false,
      code: 'STORAGE_NOT_CONFIGURED',
      message: 'Хранилище медиафайлов (S3/MinIO) не настроено — задайте переменные S3_*.',
    };
  const product = await prisma.product.findUnique({
    where: { id: parsed.data.productId },
    select: { sku: true },
  });
  if (!product) return { ok: false, code: 'NOT_FOUND' };
  const safeName = parsed.data.fileName
    .toLowerCase()
    .replace(/[^a-z0-9.]+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 80);
  const folder = parsed.data.purpose === 'image' ? 'products' : 'documents';
  const storageKey = `${folder}/${product.sku.toLowerCase()}/${Date.now().toString(36)}-${safeName}`;
  const signed = presignPut(storageKey, parsed.data.contentType);
  if (!signed) return { ok: false, code: 'STORAGE_NOT_CONFIGURED' };
  return { ok: true, data: { ...signed, storageKey } };
}

const registerImageSchema = z.object({
  productId: z.string().min(1),
  storageKey: z.string().min(1),
  mimeType: z.string().min(1),
  sizeBytes: z.number().int().min(0),
  width: z.number().int().min(1).max(20_000).nullable(),
  height: z.number().int().min(1).max(20_000).nullable(),
  blurDataUrl: z.string().max(4000).nullable(),
  alt: z.object({
    sk: z.string().max(200),
    en: z.string().max(200),
    de: z.string().max(200),
    uk: z.string().max(200),
  }),
  kind: z
    .enum(['IMAGE', 'GALLERY', 'ENERGY_LABEL', 'DATASHEET_PDF', 'MANUAL_PDF', 'VIDEO'])
    .default('GALLERY'),
  setPrimary: z.boolean().default(false),
});

export async function registerProductMedia(
  raw: z.input<typeof registerImageSchema>,
): Promise<ActionResult<{ mediaId: string }>> {
  const session = await assertAdmin('products.edit');
  const parsed = registerImageSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, code: 'INVALID_INPUT' };
  const d = parsed.data;
  const media = await prisma.$transaction(async (tx) => {
    const m = await tx.media.upsert({
      where: { storageKey: d.storageKey },
      create: {
        storageKey: d.storageKey,
        mimeType: d.mimeType,
        sizeBytes: d.sizeBytes,
        width: d.width,
        height: d.height,
        blurDataUrl: d.blurDataUrl,
        altSk: d.alt.sk,
        altEn: d.alt.en,
        altDe: d.alt.de,
        altUk: d.alt.uk,
      },
      update: {
        mimeType: d.mimeType,
        sizeBytes: d.sizeBytes,
        width: d.width,
        height: d.height,
        blurDataUrl: d.blurDataUrl,
        altSk: d.alt.sk,
        altEn: d.alt.en,
        altDe: d.alt.de,
        altUk: d.alt.uk,
      },
    });
    const count = await tx.productMedia.count({ where: { productId: d.productId } });
    await tx.productMedia.upsert({
      where: { productId_mediaId: { productId: d.productId, mediaId: m.id } },
      create: {
        productId: d.productId,
        mediaId: m.id,
        kind: d.kind as ProductMediaKind,
        sortOrder: count,
      },
      update: { kind: d.kind as ProductMediaKind },
    });
    if (d.setPrimary || count === 0)
      await tx.product.update({ where: { id: d.productId }, data: { primaryMediaId: m.id } });
    await audit(
      session,
      'MEDIA_ADDED',
      'Product',
      d.productId,
      { mediaId: m.id, storageKey: d.storageKey },
      tx,
    );
    return m;
  });
  revalidateTag(cacheTags.product(d.productId));
  revalidateTag(cacheTags.products);
  return { ok: true, data: { mediaId: media.id } };
}

export async function setPrimaryMedia(productId: string, mediaId: string): Promise<ActionResult> {
  const session = await assertAdmin('products.edit');
  await prisma.product.update({ where: { id: productId }, data: { primaryMediaId: mediaId } });
  await audit(session, 'MEDIA_PRIMARY_SET', 'Product', productId, { mediaId });
  revalidateTag(cacheTags.product(productId));
  revalidateTag(cacheTags.products);
  return { ok: true, data: undefined };
}

export async function unlinkProductMedia(
  productId: string,
  mediaId: string,
): Promise<ActionResult> {
  const session = await assertAdmin('products.edit');
  await prisma.$transaction(async (tx) => {
    await tx.productMedia.deleteMany({ where: { productId, mediaId } });
    const p = await tx.product.findUnique({
      where: { id: productId },
      select: { primaryMediaId: true },
    });
    if (p?.primaryMediaId === mediaId) {
      const next = await tx.productMedia.findFirst({
        where: { productId },
        orderBy: { sortOrder: 'asc' },
      });
      await tx.product.update({
        where: { id: productId },
        data: { primaryMediaId: next?.mediaId ?? null },
      });
    }
    await audit(session, 'MEDIA_REMOVED', 'Product', productId, { mediaId }, tx);
  });
  revalidateTag(cacheTags.product(productId));
  revalidateTag(cacheTags.products);
  return { ok: true, data: undefined };
}

const documentSchema = z.object({
  productId: z.string().min(1),
  storageKey: z.string().min(1),
  sizeBytes: z.number().int().min(0),
  locale: z.enum(['SK', 'EN', 'DE', 'UK']),
  kind: z.enum(['DECLARATION_CONFORMITY', 'ENERGY_LABEL', 'DATASHEET', 'MANUAL']),
});

/** Registers a compliance PDF (energy label, product fiche, DoC, manual) for a locale. */
export async function registerProductDocument(
  raw: z.input<typeof documentSchema>,
): Promise<ActionResult> {
  const session = await assertAdmin('products.edit');
  const parsed = documentSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, code: 'INVALID_INPUT' };
  const d = parsed.data;
  await prisma.$transaction(async (tx) => {
    const media = await tx.media.upsert({
      where: { storageKey: d.storageKey },
      create: { storageKey: d.storageKey, mimeType: 'application/pdf', sizeBytes: d.sizeBytes },
      update: { sizeBytes: d.sizeBytes },
    });
    await tx.productDocument.upsert({
      where: {
        productId_locale_kind: {
          productId: d.productId,
          locale: d.locale,
          kind: d.kind as ProductDocumentKind,
        },
      },
      create: {
        productId: d.productId,
        locale: d.locale,
        kind: d.kind as ProductDocumentKind,
        mediaId: media.id,
      },
      update: { mediaId: media.id },
    });
    await audit(
      session,
      'DOCUMENT_ADDED',
      'Product',
      d.productId,
      { kind: d.kind, locale: d.locale, storageKey: d.storageKey },
      tx,
    );
  });
  revalidateTag(cacheTags.product(d.productId));
  return { ok: true, data: undefined };
}

export async function removeProductDocument(
  productId: string,
  locale: DbLocale,
  kind: ProductDocumentKind,
): Promise<ActionResult> {
  const session = await assertAdmin('products.edit');
  if (kind === 'ENERGY_LABEL') {
    // A published product in a labelled category may not lose its energy label (Reg. (EU) 2017/1369).
    const product = await prisma.product.findUnique({
      where: { id: productId },
      select: { status: true, type: true, categoryId: true },
    });
    if (product?.status === 'ACTIVE' && product.type === 'PHYSICAL') {
      const labelCats = await energyLabelCategoryIds();
      if (labelCats.has(product.categoryId))
        return {
          ok: false,
          code: 'LABEL_REQUIRED',
          message:
            'Активный товар в этой категории должен иметь энергетическую этикетку. Сначала загрузите новую этикетку или снимите товар с продажи.',
        };
    }
  }
  await prisma.productDocument.deleteMany({ where: { productId, locale, kind } });
  await audit(session, 'DOCUMENT_REMOVED', 'Product', productId, { kind, locale });
  revalidateTag(cacheTags.product(productId));
  return { ok: true, data: undefined };
}
