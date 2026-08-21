'use server';

import { headers } from 'next/headers';
import { getLocale } from 'next-intl/server';
import { z } from 'zod';
import { emailSchema, isAppLocale, phoneSchema, toDbLocale } from '@karpan/shared';
import { prisma } from '@/lib/db';
import { limitAction } from '@/lib/rate-limit';

/**
 * Lead forms: callback request, site-visit / quote request, back-in-stock notification.
 * Anti-bot: honeypot field (`website`) + minimal fill time; no CAPTCHA (accessibility).
 */

const baseSchema = z.object({
  website: z.string().max(0).optional(), // honeypot — must stay empty
  startedAt: z.coerce.number().optional(), // epoch ms when the form was rendered
  sourceUrl: z.string().max(500).optional(),
});

function looksAutomated(input: z.infer<typeof baseSchema>): boolean {
  if (input.website) return true;
  if (input.startedAt && Date.now() - input.startedAt < 1500) return true;
  return false;
}

export type FormResult =
  { ok: true } | { ok: false; code: 'INVALID_INPUT' | 'REJECTED'; fields?: Record<string, string> };

const callbackSchema = baseSchema.extend({
  name: z.string().trim().min(2).max(120),
  phone: phoneSchema,
  timeWindow: z.enum(['morning', 'midday', 'afternoon', 'anytime']),
  message: z.string().trim().max(1000).optional(),
});

export type CallbackInput = z.input<typeof callbackSchema>;

export async function requestCallback(raw: CallbackInput): Promise<FormResult> {
  if (!(await limitAction('enquiry', 8, 10 * 60_000)).ok) return { ok: false, code: 'REJECTED' };
  const parsed = callbackSchema.safeParse(raw);
  if (!parsed.success)
    return { ok: false, code: 'INVALID_INPUT', fields: fieldErrors(parsed.error) };
  if (looksAutomated(parsed.data)) return { ok: true }; // silently drop
  const locale = await currentLocale();
  await prisma.enquiry.create({
    data: {
      type: 'CALLBACK',
      name: parsed.data.name,
      phone: parsed.data.phone,
      locale: toDbLocale(locale),
      preferredTimeWindow: parsed.data.timeWindow,
      message: parsed.data.message,
      sourceUrl: parsed.data.sourceUrl ?? (await headers()).get('referer') ?? undefined,
    },
  });
  return { ok: true };
}

const quoteSchema = baseSchema.extend({
  name: z.string().trim().min(2).max(120),
  phone: phoneSchema,
  email: emailSchema.optional().or(z.literal('')),
  city: z.string().trim().min(2).max(120),
  roomAreaM2: z.coerce.number().int().min(5).max(1000).optional(),
  buildingType: z.enum(['flat', 'house', 'office', 'other']).optional(),
  floorsCount: z.coerce.number().int().min(1).max(20).optional(),
  message: z.string().trim().max(2000).optional(),
});

export type QuoteInput = z.input<typeof quoteSchema>;

export async function requestSiteVisit(raw: QuoteInput): Promise<FormResult> {
  if (!(await limitAction('enquiry', 8, 10 * 60_000)).ok) return { ok: false, code: 'REJECTED' };
  const parsed = quoteSchema.safeParse(raw);
  if (!parsed.success)
    return { ok: false, code: 'INVALID_INPUT', fields: fieldErrors(parsed.error) };
  if (looksAutomated(parsed.data)) return { ok: true };
  const locale = await currentLocale();
  await prisma.enquiry.create({
    data: {
      type: 'QUOTE',
      name: parsed.data.name,
      phone: parsed.data.phone,
      email: parsed.data.email || undefined,
      locale: toDbLocale(locale),
      city: parsed.data.city,
      roomAreaM2: parsed.data.roomAreaM2,
      buildingType: parsed.data.buildingType,
      floorsCount: parsed.data.floorsCount,
      message: parsed.data.message,
      sourceUrl: parsed.data.sourceUrl ?? (await headers()).get('referer') ?? undefined,
    },
  });
  return { ok: true };
}

const backInStockSchema = baseSchema.extend({
  productId: z.string().min(1),
  email: emailSchema,
});

export async function requestBackInStock(
  raw: z.input<typeof backInStockSchema>,
): Promise<FormResult> {
  if (!(await limitAction('enquiry', 8, 10 * 60_000)).ok) return { ok: false, code: 'REJECTED' };
  const parsed = backInStockSchema.safeParse(raw);
  if (!parsed.success)
    return { ok: false, code: 'INVALID_INPUT', fields: fieldErrors(parsed.error) };
  if (looksAutomated(parsed.data)) return { ok: true };
  const locale = await currentLocale();
  await prisma.backInStockRequest.upsert({
    where: { productId_email: { productId: parsed.data.productId, email: parsed.data.email } },
    create: {
      productId: parsed.data.productId,
      email: parsed.data.email,
      locale: toDbLocale(locale),
    },
    update: { notifiedAt: null },
  });
  return { ok: true };
}

async function currentLocale() {
  const l = await getLocale();
  return isAppLocale(l) ? l : 'sk';
}

function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? '_');
    if (!out[key]) out[key] = issue.code;
  }
  return out;
}
