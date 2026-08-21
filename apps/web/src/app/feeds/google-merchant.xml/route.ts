import { euro, energyLabel, loadFeedRows, xml } from '@/lib/feeds/products';
import { siteName, siteUrl } from '@/lib/site';

/**
 * Google Merchant Center product feed (RSS 2.0 + g: namespace), Slovak locale, EUR, target SK.
 * Includes the EU energy-labelling attributes required for HVAC (energy_efficiency_class + scale)
 * and shipping per product. Items without an image are emitted without image_link (Merchant Center
 * flags them until photos are uploaded — see ASSETS-NEEDED.md).
 */
export const revalidate = 3600;

const AVAILABILITY = {
  in_stock: 'in_stock',
  backorder: 'backorder',
  out_of_stock: 'out_of_stock',
} as const;

export async function GET(): Promise<Response> {
  const rows = await loadFeedRows('sk');
  const items = rows.map((r) => {
    const parts = [
      `<g:id>${xml(r.id)}</g:id>`,
      `<g:item_group_id>${xml(r.groupId)}</g:item_group_id>`,
      `<g:title>${xml(r.title.slice(0, 150))}</g:title>`,
      `<g:description>${xml(r.description.slice(0, 5000))}</g:description>`,
      `<g:link>${xml(r.url)}</g:link>`,
      r.imageUrl ? `<g:image_link>${xml(r.imageUrl)}</g:image_link>` : '',
      '<g:condition>new</g:condition>',
      `<g:availability>${AVAILABILITY[r.availability]}</g:availability>`,
      r.compareAtCents
        ? `<g:price>${euro(r.compareAtCents)} EUR</g:price><g:sale_price>${euro(r.priceCents)} EUR</g:sale_price>`
        : `<g:price>${euro(r.priceCents)} EUR</g:price>`,
      r.brand ? `<g:brand>${xml(r.brand)}</g:brand>` : '',
      r.gtin
        ? `<g:gtin>${xml(r.gtin)}</g:gtin>`
        : `<g:identifier_exists>${r.brand ? 'yes' : 'no'}</g:identifier_exists>`,
      `<g:mpn>${xml(r.mpn)}</g:mpn>`,
      `<g:product_type>${xml(r.categoryPath)}</g:product_type>`,
      r.energyClass
        ? `<g:energy_efficiency_class>${xml(energyLabel(r.energyClass))}</g:energy_efficiency_class>`
        : '',
      r.energyScaleBottom
        ? `<g:min_energy_efficiency_class>${xml(energyLabel(r.energyScaleBottom))}</g:min_energy_efficiency_class>`
        : '',
      r.energyScaleTop
        ? `<g:max_energy_efficiency_class>${xml(energyLabel(r.energyScaleTop))}</g:max_energy_efficiency_class>`
        : '',
      r.shippingCents !== null
        ? `<g:shipping><g:country>SK</g:country><g:service>Kuriér</g:service><g:price>${euro(r.shippingCents)} EUR</g:price></g:shipping>`
        : '',
      r.weightGrams
        ? `<g:shipping_weight>${(r.weightGrams / 1000).toFixed(2)} kg</g:shipping_weight>`
        : '',
    ];
    return `  <item>\n${parts
      .filter(Boolean)
      .map((p) => `    ${p}`)
      .join('\n')}\n  </item>`;
  });
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
<channel>
  <title>${xml(siteName)}</title>
  <link>${xml(siteUrl)}</link>
  <description>${xml(`${siteName} — klimatizácie, tepelné čerpadlá, vykurovanie`)}</description>
${items.join('\n')}
</channel>
</rss>
`;
  return new Response(body, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
      'X-Robots-Tag': 'noindex',
    },
  });
}
