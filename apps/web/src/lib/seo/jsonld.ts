import type { AppLocale } from '@karpan/shared';
import type { CompanyInfo } from '@/lib/settings';
import { siteName, siteUrl } from '@/lib/site';
import type { ProductDetailDto } from '@/lib/catalog/products';

/**
 * JSON-LD builders. Plain objects; rendered by <JsonLd/> into a script tag.
 * Only real data goes in: no aggregateRating unless approved reviews exist.
 */

type JsonLd = Record<string, unknown>;

export function organizationJsonLd(company: CompanyInfo): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': ['Organization', 'LocalBusiness', 'HVACBusiness'],
    '@id': `${siteUrl}/#organization`,
    name: siteName,
    legalName: company.legalName,
    url: siteUrl,
    telephone: company.phone,
    email: company.email,
    ...(company.icDph ? { vatID: company.icDph } : {}),
    taxID: company.dic,
    foundingDate: company.foundedOn,
    address: {
      '@type': 'PostalAddress',
      streetAddress: company.street,
      // Without the borough ("Bratislava – mestská časť …").
      addressLocality: company.city.split(' – ')[0],
      postalCode: company.postalCode,
      addressCountry: company.countryCode,
    },
    areaServed: { '@type': 'Country', name: 'Slovakia', identifier: 'SK' },
    openingHoursSpecification: {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      opens: company.openingHours.opens,
      closes: company.openingHours.closes,
    },
    priceRange: '€€',
  };
}

export function websiteJsonLd(locale: AppLocale, searchPath: string): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${siteUrl}/#website`,
    url: siteUrl,
    name: siteName,
    inLanguage: locale,
    publisher: { '@id': `${siteUrl}/#organization` },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${siteUrl}${searchPath}?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

export function breadcrumbJsonLd(items: Array<{ name: string; href: string }>): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: `${siteUrl}${item.href}`,
    })),
  };
}

export function faqJsonLd(items: Array<{ question: string; answer: string }>): JsonLd | null {
  if (items.length === 0) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  };
}

const AVAILABILITY = {
  in_stock: 'https://schema.org/InStock',
  backorder: 'https://schema.org/BackOrder',
  sold_out: 'https://schema.org/OutOfStock',
  service: 'https://schema.org/InStock',
} as const;

export function productJsonLd(
  product: ProductDetailDto,
  locale: AppLocale,
  canonicalPath: string,
): JsonLd {
  const priceValidUntil = new Date();
  priceValidUntil.setMonth(priceValidUntil.getMonth() + 3);
  const images = product.gallery.map((g) => g.url).filter((u): u is string => Boolean(u));
  const shippingDays =
    product.stock.status === 'in_stock'
      ? { min: 2, max: 4 }
      : { min: product.stock.leadTimeDays, max: product.stock.leadTimeDays + 4 };

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${siteUrl}${canonicalPath}#product`,
    name: product.name,
    ...(images.length ? { image: images } : {}),
    sku: product.sku,
    ...(product.gtin ? { gtin13: product.gtin } : {}),
    ...(product.brandName ? { brand: { '@type': 'Brand', name: product.brandName } } : {}),
    description: product.shortDescription ?? undefined,
    ...(product.reviews.count > 0 && product.reviews.average !== null
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: product.reviews.average,
            reviewCount: product.reviews.count,
            bestRating: 5,
            worstRating: 1,
          },
        }
      : {}),
    ...(product.energyClassCooling
      ? {
          hasEnergyConsumptionDetails: {
            '@type': 'EnergyConsumptionDetails',
            hasEnergyEfficiencyCategory: `https://schema.org/EUEnergyEfficiencyCategory${energyToken(product.energyClassCooling)}`,
            energyEfficiencyScaleMin: 'https://schema.org/EUEnergyEfficiencyCategoryD',
            energyEfficiencyScaleMax: 'https://schema.org/EUEnergyEfficiencyCategoryA3Plus',
          },
        }
      : {}),
    offers: {
      '@type': 'Offer',
      url: `${siteUrl}${canonicalPath}`,
      priceCurrency: 'EUR',
      price: (product.priceCents / 100).toFixed(2),
      priceValidUntil: priceValidUntil.toISOString().slice(0, 10),
      availability: AVAILABILITY[product.stock.status],
      itemCondition: 'https://schema.org/NewCondition',
      seller: { '@id': `${siteUrl}/#organization` },
      shippingDetails: {
        '@type': 'OfferShippingDetails',
        shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'SK' },
        deliveryTime: {
          '@type': 'ShippingDeliveryTime',
          handlingTime: { '@type': 'QuantitativeValue', minValue: 0, maxValue: 1, unitCode: 'DAY' },
          transitTime: {
            '@type': 'QuantitativeValue',
            minValue: shippingDays.min,
            maxValue: shippingDays.max,
            unitCode: 'DAY',
          },
        },
      },
      hasMerchantReturnPolicy: {
        '@type': 'MerchantReturnPolicy',
        applicableCountry: 'SK',
        returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
        merchantReturnDays: 14,
        returnMethod: 'https://schema.org/ReturnByMail',
        returnFees: 'https://schema.org/ReturnShippingFees',
      },
    },
    inLanguage: locale,
  };
}

function energyToken(cls: string): string {
  return (
    {
      APPP: 'A3Plus',
      APP: 'A2Plus',
      AP: 'A1Plus',
      A: 'A',
      B: 'B',
      C: 'C',
      D: 'D',
      E: 'E',
      F: 'F',
      G: 'G',
    }[cls] ?? 'A'
  );
}
