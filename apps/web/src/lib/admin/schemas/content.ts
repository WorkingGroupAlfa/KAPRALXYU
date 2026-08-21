import { z } from 'zod';
import { sanitizeHtml } from '@/lib/html/sanitize';

/** Page/guide editor contract shared by the client form and savePage. */
const pageTranslation = z.object({
  title: z.string().trim().max(200),
  slug: z
    .string()
    .trim()
    .max(200)
    .regex(/^[a-z0-9-]*$/),
  excerpt: z.string().trim().max(500),
  bodyHtml: z
    .string()
    .max(200_000)
    .transform((v) => sanitizeHtml(v)),
  metaTitle: z.string().trim().max(120),
  metaDescription: z.string().trim().max(320),
  noIndex: z.boolean(),
});

export const pageFormSchema = z.object({
  key: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/),
  template: z.enum(['LEGAL', 'GUIDE', 'LANDING']),
  isActive: z.boolean(),
  relatedCategoryKey: z.string().trim().max(80).nullable(),
  publishedAt: z.string().nullable(),
  translations: z.object({
    sk: pageTranslation,
    en: pageTranslation,
    de: pageTranslation,
    uk: pageTranslation,
  }),
  faq: z.array(
    z.object({
      locale: z.enum(['SK', 'EN', 'DE', 'UK']),
      question: z.string().trim().min(1).max(300),
      answer: z.string().trim().min(1).max(3000),
    }),
  ),
});
export type PageFormValues = z.input<typeof pageFormSchema>;
