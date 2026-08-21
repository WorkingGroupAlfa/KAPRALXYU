import { prisma } from '@karpan/db';
import { env } from '../env.js';
import { logger } from '../lib/logger.js';
import { deliver } from '../mail/transport.js';

/**
 * "Notify me when available": for every pending BackInStockRequest whose product is ACTIVE and has
 * sellable stock again (on hand − reserved > 0 on any variant, or a non-tracked stock policy),
 * send one e-mail in the request's locale and stamp `notifiedAt`. Idempotent: a stamped request
 * is never mailed again; a later out-of-stock/in-stock cycle needs a new request.
 */
type Locale = 'sk' | 'en' | 'de' | 'uk';

const PRODUCT_PATH: Record<Locale, string> = {
  sk: '/produkt',
  en: '/en/product',
  de: '/de/produkt',
  uk: '/uk/produkt',
};

const COPY: Record<
  Locale,
  {
    subject: (name: string) => string;
    title: string;
    body: (name: string) => string;
    cta: string;
    footer: string;
  }
> = {
  sk: {
    subject: (name) => `${name} je opäť skladom`,
    title: 'Opäť skladom',
    body: (name) =>
      `Produkt ${name}, o ktorý ste mali záujem, je opäť na sklade. Počet kusov je obmedzený – objednávku vybavíme v poradí, v akom prídu.`,
    cta: 'Zobraziť produkt',
    footer:
      'Tento e-mail ste dostali, lebo ste si na našej stránke vyžiadali upozornenie na dostupnosť. Ide o jednorazovú správu; vašu adresu na marketing nepoužívame.',
  },
  en: {
    subject: (name) => `${name} is back in stock`,
    title: 'Back in stock',
    body: (name) =>
      `${name}, the product you asked about, is available again. Quantity is limited – orders are processed in the order received.`,
    cta: 'View product',
    footer:
      'You received this e-mail because you requested an availability alert on our website. This is a one-off message; we do not use your address for marketing.',
  },
  uk: {
    subject: (name) => `${name} знову в наявності`,
    title: 'Знову в наявності',
    body: (name) =>
      `${name} — товар, яким ви цікавилися, знову доступний. Кількість обмежена: замовлення опрацьовуємо в порядку надходження.`,
    cta: 'Переглянути товар',
    footer:
      'Ви отримали цей лист, бо на нашому сайті замовили сповіщення про наявність. Це одноразове повідомлення; вашу адресу для маркетингу ми не використовуємо.',
  },
  de: {
    subject: (name) => `${name} ist wieder auf Lager`,
    title: 'Wieder auf Lager',
    body: (name) =>
      `${name}, das Produkt, nach dem Sie gefragt haben, ist wieder verfügbar. Die Stückzahl ist begrenzt – Bestellungen werden in der Reihenfolge des Eingangs bearbeitet.`,
    cta: 'Produkt ansehen',
    footer:
      'Sie erhalten diese E-Mail, weil Sie auf unserer Website eine Verfügbarkeitsbenachrichtigung angefordert haben. Dies ist eine einmalige Nachricht; wir nutzen Ihre Adresse nicht für Marketing.',
  },
};

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export async function notifyBackInStock(limit = 200): Promise<number> {
  const pending = await prisma.backInStockRequest.findMany({
    where: { notifiedAt: null },
    take: limit,
    orderBy: { createdAt: 'asc' },
    include: {
      product: {
        include: {
          translations: true,
          variants: { include: { inventory: true } },
        },
      },
    },
  });
  let sent = 0;
  for (const r of pending) {
    const p = r.product;
    if (p.status !== 'ACTIVE') continue;
    const inStock =
      p.stockPolicy !== 'TRACKED' ||
      p.variants.some(
        (v) => (v.inventory?.quantityOnHand ?? 0) - (v.inventory?.quantityReserved ?? 0) > 0,
      );
    if (!inStock) continue;
    const locale = r.locale.toLowerCase() as Locale;
    const t =
      p.translations.find((x) => x.locale === r.locale) ??
      p.translations.find((x) => x.locale === 'SK');
    if (!t) continue;
    const url = `${env.NEXT_PUBLIC_SITE_URL}${PRODUCT_PATH[locale]}/${t.slug}`;
    const c = COPY[locale];
    const text = [c.title, '', c.body(t.name), '', `${c.cta}: ${url}`, '', c.footer].join('\n');
    const html = `<!doctype html><html lang="${locale}"><head><meta charset="utf-8"><title>${esc(c.subject(t.name))}</title></head>
<body style="margin:0;background:#F2F4F6;font-family:'Source Sans 3',Segoe UI,Arial,sans-serif;color:#14181D;line-height:1.6">
<table role="presentation" width="100%" style="padding:24px 0"><tr><td align="center">
<table role="presentation" width="600" style="max-width:600px;width:100%;background:#FFFFFF;border:1px solid #E1E5EA;border-radius:4px"><tr><td style="padding:28px">
  <h1 style="margin:0 0 12px;font-family:Archivo,Segoe UI,Arial,sans-serif;font-size:24px">${esc(c.title)}</h1>
  <p style="margin:0 0 16px;font-size:17px">${esc(c.body(t.name))}</p>
  <p style="margin:0 0 24px"><a href="${esc(url)}" style="display:inline-block;background:#1F6FEB;color:#FFFFFF;text-decoration:none;font-weight:600;padding:12px 20px;border-radius:4px">${esc(c.cta)}</a></p>
  <p style="margin:0;font-size:13px;color:#5B6672;border-top:1px solid #E1E5EA;padding-top:12px">${esc(c.footer)}</p>
</td></tr></table></td></tr></table></body></html>`;
    try {
      await deliver({ to: r.email, subject: c.subject(t.name), html, text });
      await prisma.backInStockRequest.update({
        where: { id: r.id },
        data: { notifiedAt: new Date() },
      });
      sent += 1;
    } catch (err) {
      logger.error({ err, requestId: r.id }, 'back-in-stock mail failed');
    }
  }
  return sent;
}
