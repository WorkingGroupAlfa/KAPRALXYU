import { euro, loadFeedRows, xml } from '@/lib/feeds/products';

/**
 * Pricemania.sk product feed. availability: 0 = in stock, otherwise days until dispatch;
 * price includes VAT; delivery_cost is the cheapest tariff for the product.
 */
export const revalidate = 3600;

const XML_HEADERS = {
  'Content-Type': 'application/xml; charset=utf-8',
  'Cache-Control': 'public, max-age=3600',
  'X-Robots-Tag': 'noindex',
};

export async function GET(): Promise<Response> {
  const rows = await loadFeedRows('sk');
  const items = rows.map((r) => {
    const days =
      r.availability === 'in_stock' ? 0 : r.availability === 'backorder' ? r.leadTimeDays : 30;
    const parts = [
      `<id>${xml(r.id)}</id>`,
      `<name>${xml(r.title)}</name>`,
      `<description>${xml(r.description)}</description>`,
      `<url>${xml(r.url)}</url>`,
      r.imageUrl ? `<image>${xml(r.imageUrl)}</image>` : '',
      `<price>${euro(r.priceCents)}</price>`,
      r.brand ? `<manufacturer>${xml(r.brand)}</manufacturer>` : '',
      `<category>${xml(r.categoryPath)}</category>`,
      r.gtin ? `<ean>${xml(r.gtin)}</ean>` : '',
      `<part_number>${xml(r.mpn)}</part_number>`,
      `<availability>${days}</availability>`,
      r.shippingCents !== null ? `<delivery_cost>${euro(r.shippingCents)}</delivery_cost>` : '',
    ];
    return `  <product>\n${parts
      .filter(Boolean)
      .map((p) => `    ${p}`)
      .join('\n')}\n  </product>`;
  });
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<products>\n${items.join('\n')}\n</products>\n`;
  return new Response(body, { headers: XML_HEADERS });
}
