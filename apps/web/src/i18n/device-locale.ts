import type { Locale } from './routing';

/**
 * Device/browser language → site language. Slovak, English and Ukrainian map to themselves, Russian
 * is served in Ukrainian, every other language in English. Only the primary language counts.
 * Null when the visitor sends no language at all (mostly crawlers): the page stays as requested.
 */
export function localeForDevice(tag: string | null | undefined): Locale | null {
  const language = tag?.trim().toLowerCase().split(/[-_]/)[0];
  if (!language || !/^[a-z]{2,3}$/.test(language)) return null;
  if (language === 'sk') return 'sk';
  if (language === 'uk' || language === 'ru') return 'uk';
  return 'en';
}

/** First language of an Accept-Language header by weight: "uk-UA,uk;q=0.9,en;q=0.8" → "uk-UA". */
export function primaryLanguage(header: string | null): string | null {
  if (!header) return null;
  const entries = header
    .split(',')
    .map((part) => {
      const [tag = '', ...params] = part.trim().split(';');
      const q = params.map((p) => /^\s*q=([\d.]+)\s*$/.exec(p)?.[1]).find(Boolean);
      return { tag, q: q === undefined ? 1 : Number(q) };
    })
    .filter((e) => e.tag && e.tag !== '*' && e.q > 0);
  entries.sort((a, b) => b.q - a.q);
  return entries[0]?.tag ?? null;
}

/** Crawlers must index the page they asked for; some render with an en-US browser (CUBOT is a phone). */
export const CRAWLER =
  /(?<!cu)bot\b|crawl|spider|slurp|lighthouse|facebookexternalhit|whatsapp|preview/i;
