import type { AppLocale } from '@karpan/shared';
import type { CompanyInfo } from '@/lib/settings';

/**
 * Legal HTML post-processing:
 *  - {{tokens}} → seller identity from Settings, policy version, dates, tariffs
 *  - `<!-- slot:name -->` comments split the HTML so live React components can be interleaved
 * The HTML itself is trusted editorial content maintained in the admin (Obsah).
 */
export interface LegalTokens {
  company: CompanyInfo;
  policyVersion: string;
  updated: string;
  codFee: string;
  codMax: string;
}

const LOCALE_TAG: Record<AppLocale, string> = {
  sk: 'sk-SK',
  en: 'en-GB',
  uk: 'uk-UA',
};

export function formatLegalDate(iso: string, locale: AppLocale): string {
  return new Intl.DateTimeFormat(LOCALE_TAG[locale], {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(iso));
}

export function applyTokens(html: string, t: LegalTokens): string {
  const c = t.company;
  const map: Record<string, string> = {
    legalName: c.legalName,
    address: `${c.street}, ${c.postalCode} ${c.city}`,
    street: c.street,
    city: c.city,
    postalCode: c.postalCode,
    ico: c.ico,
    dic: c.dic,
    icDph: c.icDph ? `, IČ DPH ${c.icDph}` : '', // whole clause: empty until the number is known
    registry: c.registry,
    email: c.email,
    phone: c.phone,
    supervisor: c.supervisor,
    policyVersion: t.policyVersion,
    updated: t.updated,
    codFee: t.codFee,
    codMax: t.codMax,
  };
  return html.replace(/\{\{\s*([a-zA-Z]+)\s*\}\}/g, (m, key: string) => map[key] ?? m);
}

export type LegalSlot =
  'cookieTable' | 'cmpButton' | 'shippingTable' | 'withdrawalForm' | 'dataRequestForm';
export type LegalChunk = { type: 'html'; html: string } | { type: 'slot'; slot: LegalSlot };

const SLOT_RE = /<!--\s*slot:([a-zA-Z]+)\s*-->/g;
const KNOWN: ReadonlySet<string> = new Set([
  'cookieTable',
  'cmpButton',
  'shippingTable',
  'withdrawalForm',
  'dataRequestForm',
]);

export function splitSlots(html: string): LegalChunk[] {
  const out: LegalChunk[] = [];
  let last = 0;
  for (const m of html.matchAll(SLOT_RE)) {
    const idx = m.index ?? 0;
    if (idx > last) out.push({ type: 'html', html: html.slice(last, idx) });
    const name = m[1] ?? '';
    if (KNOWN.has(name)) out.push({ type: 'slot', slot: name as LegalSlot });
    last = idx + m[0].length;
  }
  if (last < html.length) out.push({ type: 'html', html: html.slice(last) });
  return out;
}

/** Table of contents from <h2 id="..."> headings (ids are authored in the seed / admin). */
export function extractToc(html: string): Array<{ id: string; label: string }> {
  const items: Array<{ id: string; label: string }> = [];
  for (const m of html.matchAll(/<h2\s+id="([^"]+)"[^>]*>([\s\S]*?)<\/h2>/g)) {
    items.push({ id: m[1] ?? '', label: (m[2] ?? '').replace(/<[^>]+>/g, '').trim() });
  }
  return items;
}
