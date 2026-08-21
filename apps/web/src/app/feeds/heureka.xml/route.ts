import { euro, loadFeedRows, xml } from '@/lib/feeds/products';

/**
 * Heureka.sk product feed (SHOP/SHOPITEM). DELIVERY_DATE: 0 = in stock, otherwise days until
 * dispatch. Technical parameters (kW, SEER, class) go to PARAM so Heureka can pair products.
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
    const deliveryDays =
      r.availability === 'in_stock' ? 0 : r.availability === 'backorder' ? r.leadTimeDays : 30;
    const parts = [
      `<ITEM_ID>${xml(r.id)}</ITEM_ID>`,
      `<ITEMGROUP_ID>${xml(r.groupId)}</ITEMGROUP_ID>`,
      `<PRODUCTNAME>${xml(r.title)}</PRODUCTNAME>`,
      `<PRODUCT>${xml(r.title)}</PRODUCT>`,
      `<DESCRIPTION>${xml(r.description)}</DESCRIPTION>`,
      `<URL>${xml(r.url)}</URL>`,
      r.imageUrl ? `<IMGURL>${xml(r.imageUrl)}</IMGURL>` : '',
      `<PRICE_VAT>${euro(r.priceCents)}</PRICE_VAT>`,
      r.brand ? `<MANUFACTURER>${xml(r.brand)}</MANUFACTURER>` : '',
      `<CATEGORYTEXT>${xml(r.categoryPath)}</CATEGORYTEXT>`,
      r.gtin ? `<EAN>${xml(r.gtin)}</EAN>` : '',
      `<PRODUCTNO>${xml(r.mpn)}</PRODUCTNO>`,
      `<DELIVERY_DATE>${deliveryDays}</DELIVERY_DATE>`,
      r.shippingCents !== null
        ? `<DELIVERY><DELIVERY_ID>KURIER</DELIVERY_ID><DELIVERY_PRICE>${euro(r.shippingCents)}</DELIVERY_PRICE></DELIVERY>`
        : '',
      ...r.params.map(
        (p) => `<PARAM><PARAM_NAME>${xml(p.name)}</PARAM_NAME><VAL>${xml(p.value)}</VAL></PARAM>`,
      ),
    ];
    return `  <SHOPITEM>\n${parts
      .filter(Boolean)
      .map((p) => `    ${p}`)
      .join('\n')}\n  </SHOPITEM>`;
  });
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<SHOP>\n${items.join('\n')}\n</SHOP>\n`;
  return new Response(body, { headers: XML_HEADERS });
}
