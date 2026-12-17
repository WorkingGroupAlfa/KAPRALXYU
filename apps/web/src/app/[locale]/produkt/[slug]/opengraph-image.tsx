import { hasLocale } from 'next-intl';
import { getFormatter } from 'next-intl/server';
import { routing, type Locale } from '@/i18n/routing';
import { getProductBySlug } from '@/lib/catalog/products';
import { ogCard, OG_CONTENT_TYPE, OG_SIZE } from '@/lib/og/render';

export const revalidate = 3600;
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = 'Terra Energia';

const CLASS: Record<string, string> = { APPP: 'A+++', APP: 'A++', AP: 'A+' };

/** Product OG image: name, brand, key figures (kW, energy class, price). */
export default async function Image({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: requested, slug } = await params;
  const locale: Locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;
  const product = await getProductBySlug(slug, locale);
  if (!product) return ogCard({ locale, title: 'Terra Energia' });
  const format = await getFormatter({ locale });
  const facts: string[] = [];
  const kw = product.coolingKw ?? product.heatingKw;
  if (kw) facts.push(`${format.number(kw, { maximumFractionDigits: 1 })} kW`);
  const cls = product.energyClassCooling ?? product.energyClassHeating;
  if (cls) facts.push(CLASS[cls] ?? cls);
  facts.push(format.number(product.priceCents / 100, 'currency'));
  return ogCard({
    locale,
    eyebrow: product.brandName ?? undefined,
    title: product.name,
    subtitle: product.shortDescription ?? undefined,
    facts,
  });
}
