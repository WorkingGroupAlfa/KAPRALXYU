import { defineRouting } from 'next-intl/routing';

/**
 * Locale routing. sk is the default and has no prefix; en/de/uk are prefixed.
 * Static routes have translated slugs here; category/product/guide slugs are resolved from
 * the *Translation tables at request time (see lib/catalog/paths.ts, phase 2).
 *
 * localeDetection is off on purpose: we never redirect based on Accept-Language (bad for SEO).
 * Instead a non-blocking banner suggests switching (components/layout/locale-suggest-banner.tsx).
 */
export const routing = defineRouting({
  locales: ['sk', 'en', 'de', 'uk'],
  defaultLocale: 'sk',
  localePrefix: 'as-needed',
  localeDetection: false,
  localeCookie: {
    name: 'NEXT_LOCALE',
    // One year, category NECESSARY (stores an explicit user choice).
    maxAge: 60 * 60 * 24 * 365,
    sameSite: 'lax',
  },
  pathnames: {
    '/': '/',
    '/katalog': { sk: '/katalog', en: '/catalogue', de: '/katalog', uk: '/katalog' },
    '/kosik': { sk: '/kosik', en: '/cart', de: '/warenkorb', uk: '/koshyk' },
    '/pokladna': { sk: '/pokladna', en: '/checkout', de: '/kasse', uk: '/oformlennya' },
    '/pokladna/platba/[orderNumber]': {
      sk: '/pokladna/platba/[orderNumber]',
      en: '/checkout/payment/[orderNumber]',
      de: '/kasse/zahlung/[orderNumber]',
      uk: '/oformlennya/oplata/[orderNumber]',
    },
    '/pokladna/dakujeme/[orderNumber]': {
      sk: '/pokladna/dakujeme/[orderNumber]',
      en: '/checkout/thank-you/[orderNumber]',
      de: '/kasse/danke/[orderNumber]',
      uk: '/oformlennya/dyakuyemo/[orderNumber]',
    },
    '/porovnanie': { sk: '/porovnanie', en: '/compare', de: '/vergleich', uk: '/porivnyannya' },
    '/vyhladavanie': { sk: '/vyhladavanie', en: '/search', de: '/suche', uk: '/poshuk' },
    '/montaz': { sk: '/montaz', en: '/installation', de: '/montage', uk: '/montazh' },
    '/kontakt': { sk: '/kontakt', en: '/contact', de: '/kontakt', uk: '/kontakty' },
    '/poradna': { sk: '/poradna', en: '/guides', de: '/ratgeber', uk: '/porady' },
    '/poradna/[slug]': {
      sk: '/poradna/[slug]',
      en: '/guides/[slug]',
      de: '/ratgeber/[slug]',
      uk: '/porady/[slug]',
    },
    '/produkt/[slug]': {
      sk: '/produkt/[slug]',
      en: '/product/[slug]',
      de: '/produkt/[slug]',
      uk: '/produkt/[slug]',
    },
    // Legal and info pages (phase 5). Slugs are fixed here so footer links are stable from day one.
    '/obchodne-podmienky': {
      sk: '/obchodne-podmienky',
      en: '/terms-and-conditions',
      de: '/agb',
      uk: '/umovy-vykorystannya',
    },
    '/ochrana-osobnych-udajov': {
      sk: '/ochrana-osobnych-udajov',
      en: '/privacy-policy',
      de: '/datenschutz',
      uk: '/zakhyst-danykh',
    },
    '/reklamacny-poriadok': {
      sk: '/reklamacny-poriadok',
      en: '/complaints-procedure',
      de: '/reklamationsordnung',
      uk: '/reklamatsiynyy-poryadok',
    },
    '/doprava-a-platba': {
      sk: '/doprava-a-platba',
      en: '/shipping-and-payment',
      de: '/versand-und-zahlung',
      uk: '/dostavka-ta-oplata',
    },
    '/odstupenie-od-zmluvy': {
      sk: '/odstupenie-od-zmluvy',
      en: '/withdrawal-from-contract',
      de: '/widerruf',
      uk: '/vidmova-vid-dohovoru',
    },
    '/cookies': { sk: '/cookies', en: '/cookies', de: '/cookies', uk: '/cookies' },
    '/vyhlasenie-o-pristupnosti': {
      sk: '/vyhlasenie-o-pristupnosti',
      en: '/accessibility-statement',
      de: '/barrierefreiheitserklaerung',
      uk: '/deklaratsiya-dostupnosti',
    },
    '/riesenie-sporov': {
      sk: '/riesenie-sporov',
      en: '/dispute-resolution',
      de: '/streitbeilegung',
      uk: '/vyrishennya-sporiv',
    },
    // Category tree, resolved against CategoryTranslation.slug per segment (phase 2).
    '/[...categoryPath]': '/[...categoryPath]',
  },
});

export type AppPathnames = keyof typeof routing.pathnames;
export type Locale = (typeof routing.locales)[number];
