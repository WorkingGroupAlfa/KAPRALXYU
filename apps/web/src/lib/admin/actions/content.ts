'use server';

import { revalidateTag } from 'next/cache';
import { z } from 'zod';
import type { PageTemplate } from '@karpan/db';
import { prisma } from '@/lib/db';
import { cacheTags } from '@/lib/cache';
import { audit } from '../audit';
import { pageFormSchema } from '../schemas/content';
import { assertAdmin } from '../session';
import type { ActionResult } from './products';
import { LOCALES as SHARED_LOCALES, toDbLocale } from '@karpan/shared';

/** Content mutations: pages/guides, FAQ, redirects, banners. All revalidate the `pages` / category tags. */

const LOCALES = SHARED_LOCALES;

export async function savePage(
  pageId: string | null,
  raw: unknown,
): Promise<ActionResult<{ id: string }>> {
  const session = await assertAdmin('content.edit');
  const parsed = pageFormSchema.safeParse(raw);
  if (!parsed.success)
    return {
      ok: false,
      code: 'INVALID_INPUT',
      message: parsed.error.issues
        .map((i) => `${i.path.join('.')}: ${i.message}`)
        .slice(0, 4)
        .join('; '),
    };
  const v = parsed.data;
  try {
    const id = await prisma.$transaction(async (tx) => {
      const base = {
        key: v.key,
        template: v.template as PageTemplate,
        isActive: v.isActive,
        relatedCategoryKey: v.relatedCategoryKey,
        publishedAt: v.publishedAt ? new Date(v.publishedAt) : null,
      };
      const page = pageId
        ? await tx.page.update({ where: { id: pageId }, data: base })
        : await tx.page.create({ data: base });
      for (const l of LOCALES) {
        const t = v.translations[l];
        const locale = toDbLocale(l);
        if (!t.title && !t.slug) {
          await tx.pageTranslation.deleteMany({ where: { pageId: page.id, locale } });
          continue;
        }
        if (!t.title || !t.slug) throw new Error(`TRANSLATION_INCOMPLETE:${l}`);
        await tx.pageTranslation.upsert({
          where: { pageId_locale: { pageId: page.id, locale } },
          create: { pageId: page.id, locale, ...t },
          update: t,
        });
      }
      await tx.faqItem.deleteMany({ where: { pageId: page.id } });
      if (v.faq.length)
        await tx.faqItem.createMany({
          data: v.faq.map((f, i) => ({
            pageId: page.id,
            locale: f.locale,
            question: f.question,
            answer: f.answer,
            sortOrder: i,
          })),
        });
      await audit(
        session,
        pageId ? 'PAGE_UPDATED' : 'PAGE_CREATED',
        'Page',
        page.id,
        { key: v.key },
        tx,
      );
      return page.id;
    });
    revalidateTag(cacheTags.pages);
    revalidateTag(cacheTags.page(id));
    return { ok: true, data: { id } };
  } catch (error) {
    const message = error instanceof Error ? error.message : '';
    if (message.startsWith('TRANSLATION_INCOMPLETE'))
      return {
        ok: false,
        code: 'TRANSLATION_INCOMPLETE',
        message: `Перевод ${message.split(':')[1]}: заполните и название, и slug (либо оставьте оба пустыми).`,
      };
    if (message.includes('Unique constraint'))
      return { ok: false, code: 'DUPLICATE', message: 'Ключ или slug уже существует.' };
    throw error;
  }
}

export async function deletePage(pageId: string, confirmKey: string): Promise<ActionResult> {
  const session = await assertAdmin('content.edit');
  const page = await prisma.page.findUnique({ where: { id: pageId } });
  if (!page) return { ok: false, code: 'NOT_FOUND' };
  if (page.key !== confirmKey)
    return { ok: false, code: 'CONFIRM_MISMATCH', message: 'Введённый ключ не совпадает.' };
  await prisma.page.delete({ where: { id: pageId } });
  await audit(session, 'PAGE_DELETED', 'Page', pageId, { key: page.key });
  revalidateTag(cacheTags.pages);
  return { ok: true, data: undefined };
}

const categoryFaqSchema = z.object({
  categoryId: z.string().min(1),
  items: z.array(
    z.object({
      locale: z.enum(['SK', 'EN', 'DE', 'UK']),
      question: z.string().trim().min(1).max(300),
      answer: z.string().trim().min(1).max(3000),
    }),
  ),
});

export async function saveCategoryFaq(
  raw: z.input<typeof categoryFaqSchema>,
): Promise<ActionResult> {
  const session = await assertAdmin('content.edit');
  const parsed = categoryFaqSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, code: 'INVALID_INPUT' };
  await prisma.$transaction(async (tx) => {
    await tx.faqItem.deleteMany({ where: { categoryId: parsed.data.categoryId } });
    if (parsed.data.items.length)
      await tx.faqItem.createMany({
        data: parsed.data.items.map((f, i) => ({
          categoryId: parsed.data.categoryId,
          locale: f.locale,
          question: f.question,
          answer: f.answer,
          sortOrder: i,
        })),
      });
    await audit(
      session,
      'CATEGORY_FAQ_UPDATED',
      'Category',
      parsed.data.categoryId,
      { count: parsed.data.items.length },
      tx,
    );
  });
  revalidateTag(cacheTags.category(parsed.data.categoryId));
  return { ok: true, data: undefined };
}

const redirectSchema = z.object({
  id: z.string().optional(),
  fromPath: z.string().trim().min(1).max(500).regex(/^\//),
  // Only same-site absolute paths: never protocol-relative (`//evil.tld`) or external URLs, so the
  // redirect table cannot be turned into an open redirect.
  toPath: z
    .string()
    .trim()
    .min(1)
    .max(500)
    .regex(/^\/(?!\/)/, 'Цель должна быть абсолютным путём на этом сайте (начинается с «/»).'),
  statusCode: z.union([z.literal(301), z.literal(302)]),
  isActive: z.boolean(),
});

export async function saveRedirect(raw: z.input<typeof redirectSchema>): Promise<ActionResult> {
  const session = await assertAdmin('content.edit');
  const parsed = redirectSchema.safeParse(raw);
  if (!parsed.success)
    return {
      ok: false,
      code: 'INVALID_INPUT',
      message: 'Цель и источник должны быть путями, начинающимися со слеша; код 301 или 302.',
    };
  const d = parsed.data;
  if (d.fromPath === d.toPath)
    return { ok: false, code: 'LOOP', message: 'Источник и цель совпадают.' };
  const row = d.id
    ? await prisma.redirect.update({
        where: { id: d.id },
        data: {
          fromPath: d.fromPath,
          toPath: d.toPath,
          statusCode: d.statusCode,
          isActive: d.isActive,
        },
      })
    : await prisma.redirect.create({
        data: {
          fromPath: d.fromPath,
          toPath: d.toPath,
          statusCode: d.statusCode,
          isActive: d.isActive,
        },
      });
  await audit(session, d.id ? 'REDIRECT_UPDATED' : 'REDIRECT_CREATED', 'Redirect', row.id, {
    fromPath: d.fromPath,
    toPath: d.toPath,
    statusCode: d.statusCode,
  });
  revalidateTag(cacheTags.redirects);
  return { ok: true, data: undefined };
}

export async function deleteRedirect(id: string): Promise<ActionResult> {
  const session = await assertAdmin('content.edit');
  await prisma.redirect.delete({ where: { id } });
  await audit(session, 'REDIRECT_DELETED', 'Redirect', id);
  revalidateTag(cacheTags.redirects);
  return { ok: true, data: undefined };
}

const bannerSchema = z.object({
  id: z.string().optional(),
  key: z
    .string()
    .trim()
    .min(2)
    .max(60)
    .regex(/^[a-z0-9-]+$/),
  placement: z.enum(['home_top', 'category_top', 'checkout']),
  titleSk: z.string().trim().min(1).max(200),
  titleEn: z.string().trim().min(1).max(200),
  titleDe: z.string().trim().min(1).max(200),
  titleUk: z.string().trim().min(1).max(200),
  bodySk: z.string().trim().max(1000),
  bodyEn: z.string().trim().max(1000),
  bodyDe: z.string().trim().max(1000),
  bodyUk: z.string().trim().max(1000),
  ctaLabelSk: z.string().trim().max(60),
  ctaLabelEn: z.string().trim().max(60),
  ctaLabelDe: z.string().trim().max(60),
  ctaLabelUk: z.string().trim().max(60),
  // same-site path or https URL only (rendered as a link on the storefront)
  ctaHref: z
    .string()
    .trim()
    .max(300)
    .regex(/^$|^\/(?!\/)|^https:\/\//, 'Ссылка должна быть путём на сайте или https URL.'),
  startsAt: z.string().nullable(),
  endsAt: z.string().nullable(),
  isActive: z.boolean(),
  sortOrder: z.number().int().min(0).max(999),
});

export async function saveBanner(raw: z.input<typeof bannerSchema>): Promise<ActionResult> {
  const session = await assertAdmin('content.edit');
  const parsed = bannerSchema.safeParse(raw);
  if (!parsed.success)
    return {
      ok: false,
      code: 'INVALID_INPUT',
      message: parsed.error.issues.map((i) => i.path.join('.')).join(', '),
    };
  const { id, startsAt, endsAt, ...rest } = parsed.data;
  const data = {
    ...rest,
    startsAt: startsAt ? new Date(startsAt) : null,
    endsAt: endsAt ? new Date(endsAt) : null,
  };
  const row = id
    ? await prisma.banner.update({ where: { id }, data })
    : await prisma.banner.create({ data });
  await audit(session, id ? 'BANNER_UPDATED' : 'BANNER_CREATED', 'Banner', row.id, {
    key: rest.key,
  });
  revalidateTag(cacheTags.pages);
  return { ok: true, data: undefined };
}

export async function deleteBanner(id: string): Promise<ActionResult> {
  const session = await assertAdmin('content.edit');
  await prisma.banner.delete({ where: { id } });
  await audit(session, 'BANNER_DELETED', 'Banner', id);
  revalidateTag(cacheTags.pages);
  return { ok: true, data: undefined };
}

// ---------------------------------------------------------------------------------------------
// Coupons (Obsah → Kupóny): PERCENT in basis points, FIXED in cents, FREE_SHIPPING.
// ---------------------------------------------------------------------------------------------
const couponSchema = z.object({
  id: z.string().optional(),
  code: z
    .string()
    .trim()
    .min(2)
    .max(40)
    .regex(/^[A-Z0-9-]+$/, 'Код: заглавные буквы, цифры и дефис.'),
  kind: z.enum(['PERCENT', 'FIXED', 'FREE_SHIPPING']),
  value: z.number().int().min(0).max(1_000_000),
  minOrderCents: z.number().int().min(0).nullable(),
  maxUses: z.number().int().min(1).nullable(),
  startsAt: z.string().nullable(),
  endsAt: z.string().nullable(),
  appliesToCategoryId: z.string().nullable(),
  isActive: z.boolean(),
});

export async function saveCoupon(raw: z.input<typeof couponSchema>): Promise<ActionResult> {
  const session = await assertAdmin('content.edit');
  const parsed = couponSchema.safeParse(raw);
  if (!parsed.success)
    return {
      ok: false,
      code: 'INVALID_INPUT',
      message: parsed.error.issues.map((i) => i.message || i.path.join('.')).join(', '),
    };
  const d = parsed.data;
  if (d.kind === 'PERCENT' && d.value > 10_000)
    return {
      ok: false,
      code: 'INVALID_INPUT',
      message: 'Скидка в процентах не может превышать 100 %.',
    };
  if (d.kind !== 'FREE_SHIPPING' && d.value <= 0)
    return { ok: false, code: 'INVALID_INPUT', message: 'Укажите размер скидки.' };
  const data = {
    code: d.code,
    kind: d.kind,
    value: d.kind === 'FREE_SHIPPING' ? 0 : d.value,
    minOrderCents: d.minOrderCents,
    maxUses: d.maxUses,
    startsAt: d.startsAt ? new Date(d.startsAt) : null,
    endsAt: d.endsAt ? new Date(d.endsAt) : null,
    appliesToCategoryId: d.appliesToCategoryId || null,
    isActive: d.isActive,
  };
  try {
    const row = d.id
      ? await prisma.coupon.update({ where: { id: d.id }, data })
      : await prisma.coupon.create({ data });
    await audit(session, d.id ? 'COUPON_UPDATED' : 'COUPON_CREATED', 'Coupon', row.id, {
      code: d.code,
      kind: d.kind,
      value: data.value,
    });
    return { ok: true, data: undefined };
  } catch {
    return { ok: false, code: 'DUPLICATE', message: 'Такой код уже существует.' };
  }
}

export async function deleteCoupon(id: string): Promise<ActionResult> {
  const session = await assertAdmin('content.edit');
  await prisma.coupon.delete({ where: { id } });
  await audit(session, 'COUPON_DELETED', 'Coupon', id);
  return { ok: true, data: undefined };
}
