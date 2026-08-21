import type { L10n } from '../types.js';
import { categoryContent1 } from './category-content-1.js';
import { categoryContent2 } from './category-content-2.js';
import { categoryContentUk } from './category-content-uk.js';

/**
 * Long-form category copy (intro 150–250 words above the listing, SEO block 400–700 words below,
 * 5–8 FAQ) keyed by the internal category slug. Merged into the category seed; the main
 * "klimatizacie" category carries its copy inline in categories.ts.
 */
export interface CategoryContent {
  sk: { introHtml: string; seoFooterHtml: string };
  en: { introHtml: string; seoFooterHtml: string };
  de: { introHtml: string; seoFooterHtml: string };
  uk: { introHtml: string; seoFooterHtml: string };
  faq: Array<{ question: L10n; answer: L10n }>;
}

/** SK/EN/DE live in part 1 + 2; the Ukrainian copy is merged in from its own file. */
export const categoryContent: Record<string, CategoryContent> = Object.fromEntries(
  Object.entries({ ...categoryContent1, ...categoryContent2 }).map(([slug, content]) => [
    slug,
    { ...content, uk: categoryContentUk[slug] ?? content.en },
  ]),
) as Record<string, CategoryContent>;
