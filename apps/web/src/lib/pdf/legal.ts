import 'server-only';
import type { AppLocale } from '@karpan/shared';
import { getFormatter } from 'next-intl/server';
import { getPolicyVersion } from '@/lib/consent/server';
import { getLegalPage, type LegalKey } from '@/lib/legal/queries';
import { applyTokens, formatLegalDate } from '@/lib/legal/render';
import { MiniPdf } from '@/lib/pdf/mini-pdf';
import { getCompany, getSettings } from '@/lib/settings';

/**
 * Legal page (VOP, reklamačný poriadok, …) as PDF — the "durable medium" copy attached to the
 * order confirmation e-mail (§ 6 ods. 1 zákona č. 108/2024 Z. z.). The sanitized HTML is flattened
 * into headings, paragraphs, list items and table rows; live slots (cookie table, forms) are
 * replaced by a pointer to the website.
 */

const COMBINING = /\p{M}/gu;
const ascii = (s: string) => s.normalize('NFD').replace(COMBINING, '');

const SLOT_NOTE: Record<AppLocale, string> = {
  sk: '(Interaktívna časť – aktuálne znenie nájdete na webe.)',
  en: '(Interactive section – see the current version on the website.)',
  de: '(Interaktiver Abschnitt – aktuelle Fassung auf der Website.)',
  uk: '(Інтерактивна частина — актуальну редакцію дивіться на сайті.)',
};
const FILE_NAME: Record<AppLocale, Record<LegalKey, string>> = {
  sk: {
    terms: 'obchodne-podmienky.pdf',
    privacy: 'ochrana-osobnych-udajov.pdf',
    complaints: 'reklamacny-poriadok.pdf',
    shipping: 'doprava-a-platba.pdf',
    withdrawal: 'odstupenie-od-zmluvy.pdf',
    cookies: 'cookies.pdf',
    accessibility: 'vyhlasenie-o-pristupnosti.pdf',
    disputes: 'riesenie-sporov.pdf',
  },
  en: {
    terms: 'terms-and-conditions.pdf',
    privacy: 'privacy-policy.pdf',
    complaints: 'complaints-procedure.pdf',
    shipping: 'shipping-and-payment.pdf',
    withdrawal: 'withdrawal.pdf',
    cookies: 'cookies.pdf',
    accessibility: 'accessibility-statement.pdf',
    disputes: 'dispute-resolution.pdf',
  },
  de: {
    terms: 'agb.pdf',
    privacy: 'datenschutz.pdf',
    complaints: 'reklamationsordnung.pdf',
    shipping: 'versand-und-zahlung.pdf',
    withdrawal: 'widerruf.pdf',
    cookies: 'cookies.pdf',
    accessibility: 'barrierefreiheit.pdf',
    disputes: 'streitbeilegung.pdf',
  },
  uk: {
    terms: 'umovy-vykorystannya.pdf',
    privacy: 'zakhyst-danykh.pdf',
    complaints: 'reklamatsiynyy-poryadok.pdf',
    shipping: 'dostavka-ta-oplata.pdf',
    withdrawal: 'vidmova-vid-dohovoru.pdf',
    cookies: 'cookies.pdf',
    accessibility: 'deklaratsiya-dostupnosti.pdf',
    disputes: 'vyrishennya-sporiv.pdf',
  },
};

const ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  ndash: '–',
  mdash: '—',
  hellip: '…',
  laquo: '«',
  raquo: '»',
  bdquo: '„',
  ldquo: '“',
  rdquo: '”',
  euro: '€',
  deg: '°',
  sup2: '²',
  sup3: '³',
  times: '×',
};

function decodeEntities(s: string): string {
  return s.replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z]+);/g, (m, code: string) => {
    if (code.startsWith('#x') || code.startsWith('#X'))
      return String.fromCodePoint(parseInt(code.slice(2), 16));
    if (code.startsWith('#')) return String.fromCodePoint(parseInt(code.slice(1), 10));
    return ENTITIES[code] ?? m;
  });
}

const clean = (s: string) =>
  decodeEntities(s.replace(/<[^>]+>/g, ''))
    .replace(/\s+/g, ' ')
    .trim();

type Block =
  | { kind: 'h2' | 'h3' | 'p' | 'li'; text: string }
  | { kind: 'tr'; cells: string[]; head: boolean }
  | { kind: 'slot' };

/** Flattens sanitized HTML into a linear block list (document order). */
export function htmlToBlocks(html: string): Block[] {
  const blocks: Block[] = [];
  const re = /<!--\s*slot:[a-zA-Z]+\s*-->|<(h2|h3|p|li|tr)\b[^>]*>([\s\S]*?)<\/\1>/g;
  for (const m of html.matchAll(re)) {
    if (m[0].startsWith('<!--')) {
      blocks.push({ kind: 'slot' });
      continue;
    }
    const tag = m[1] as 'h2' | 'h3' | 'p' | 'li' | 'tr';
    const inner = m[2] ?? '';
    if (tag === 'tr') {
      const cells = [...inner.matchAll(/<(th|td)\b[^>]*>([\s\S]*?)<\/\1>/g)].map((c) =>
        clean(c[2] ?? ''),
      );
      if (cells.length) blocks.push({ kind: 'tr', cells, head: /<th\b/.test(inner) });
      continue;
    }
    // a <li> may contain nested <p>; keep the li text once, the nested p is a subset
    const text = clean(inner);
    if (text) blocks.push({ kind: tag, text });
  }
  return blocks;
}

export interface RenderedLegalPdf {
  bytes: ArrayBuffer;
  fileName: string;
  title: string;
}

export async function renderLegalPdf(
  key: LegalKey,
  locale: AppLocale,
): Promise<RenderedLegalPdf | null> {
  const page = await getLegalPage(key, locale);
  if (!page) return null;
  const [company, policyVersion, settings, format] = await Promise.all([
    getCompany(),
    getPolicyVersion(),
    getSettings(),
    getFormatter({ locale }),
  ]);
  const money = (c: number) => format.number(c / 100, 'currency');
  const codFee =
    typeof settings['checkout.codFeeCents'] === 'number'
      ? (settings['checkout.codFeeCents'] as number)
      : Number(process.env.COD_FEE_CENTS ?? 290);
  const codMax =
    typeof settings['checkout.codMaxTotalCents'] === 'number'
      ? (settings['checkout.codMaxTotalCents'] as number)
      : Number(process.env.COD_MAX_TOTAL_CENTS ?? 200_000);
  const updated = formatLegalDate(page.updatedAt, locale);
  const html = applyTokens(page.bodyHtml, {
    company,
    policyVersion,
    updated,
    codFee: money(codFee),
    codMax: money(codMax),
  });

  const pdf = new MiniPdf({
    title: ascii(page.title),
    author: ascii(company.legalName),
    subject: ascii(page.title),
    lang: locale,
  });
  pdf.paragraph(company.brandName, { size: 11, color: [0.36, 0.4, 0.45], gap: 0 });
  pdf.paragraph(page.title, { size: 17, bold: true, gap: 4 });
  pdf.paragraph(`${company.legalName} · ${updated}`, { size: 9, color: [0.36, 0.4, 0.45], gap: 8 });
  pdf.rule();

  for (const b of htmlToBlocks(html)) {
    switch (b.kind) {
      case 'h2':
        pdf.space(6);
        pdf.paragraph(b.text, { size: 12.5, bold: true, gap: 3 });
        break;
      case 'h3':
        pdf.space(2);
        pdf.paragraph(b.text, { size: 11, bold: true, gap: 2 });
        break;
      case 'p':
        pdf.paragraph(b.text, { size: 10, gap: 5 });
        break;
      case 'li':
        pdf.paragraph(`• ${b.text}`, { size: 10, gap: 2 });
        break;
      case 'tr': {
        const n = b.cells.length;
        pdf.row(
          b.cells.map((c) => ({ text: c, width: 1 / n, bold: b.head })),
          { size: 8.5, rule: true, color: b.head ? [0.36, 0.4, 0.45] : undefined },
        );
        break;
      }
      case 'slot':
        pdf.paragraph(SLOT_NOTE[locale], { size: 9, color: [0.36, 0.4, 0.45], gap: 5 });
        break;
    }
  }
  pdf.space(8);
  pdf.rule();
  pdf.paragraph(
    `${company.legalName} · ${company.street}, ${company.postalCode} ${company.city} · IČO ${company.ico} · ${company.email} · ${company.phone}`,
    { size: 8.5, color: [0.36, 0.4, 0.45] },
  );
  return {
    bytes: pdf.toBuffer(new Date(page.updatedAt)),
    fileName: FILE_NAME[locale][key],
    title: page.title,
  };
}
