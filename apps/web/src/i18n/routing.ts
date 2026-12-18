import { defineRouting } from 'next-intl/routing';

/** Written by the language switcher only, so its presence means an explicit choice. */
export const localeCookie = {
  name: 'terra_lang',
  // One year, category NECESSARY.
  maxAge: 60 * 60 * 24 * 365,
  sameSite: 'lax',
} as const;

/**
 * Locale routing. sk is the default and has no prefix; en/uk are prefixed (German was removed).
 * Static routes have translated slugs here; category/product/guide slugs are resolved from
 * the *Translation tables at request time (see lib/catalog/paths.ts, phase 2).
 *
 * localeDetection is off because the rules are our own (i18n/device-locale.ts): the middleware opens
 * the home page in the device language, <DeviceLocaleRedirect> does it for other Slovak addresses.
 */
export const routing = defineRouting({
  locales: ['sk', 'en', 'uk'],
  defaultLocale: 'sk',
  localePrefix: 'as-needed',
  localeDetection: false,
  // Our own cookie above: next-intl would also write it on plain visits.
  localeCookie: false,
  pathnames: {
    '/': '/',
    '/katalog': { sk: '/katalog', en: '/catalogue', uk: '/katalog' },
    '/kosik': { sk: '/kosik', en: '/cart', uk: '/koshyk' },
    '/pokladna': { sk: '/pokladna', en: '/checkout', uk: '/oformlennya' },
    '/pokladna/platba/[orderNumber]': {
      sk: '/pokladna/platba/[orderNumber]',
      en: '/checkout/payment/[orderNumber]',

      uk: '/oformlennya/oplata/[orderNumber]',
    },
    '/pokladna/dakujeme/[orderNumber]': {
      sk: '/pokladna/dakujeme/[orderNumber]',
      en: '/checkout/thank-you/[orderNumber]',

      uk: '/oformlennya/dyakuyemo/[orderNumber]',
    },
    '/porovnanie': { sk: '/porovnanie', en: '/compare', uk: '/porivnyannya' },
    '/vyhladavanie': { sk: '/vyhladavanie', en: '/search', uk: '/poshuk' },
    '/montaz': { sk: '/montaz', en: '/installation', uk: '/montazh' },
    '/kontakt': { sk: '/kontakt', en: '/contact', uk: '/kontakty' },
    '/poradna': { sk: '/poradna', en: '/guides', uk: '/porady' },
    '/poradna/[slug]': {
      sk: '/poradna/[slug]',
      en: '/guides/[slug]',

      uk: '/porady/[slug]',
    },
    '/produkt/[slug]': {
      sk: '/produkt/[slug]',
      en: '/product/[slug]',

      uk: '/produkt/[slug]',
    },
    // Legal and info pages (phase 5). Slugs are fixed here so footer links are stable from day one.
    '/obchodne-podmienky': {
      sk: '/obchodne-podmienky',
      en: '/terms-and-conditions',

      uk: '/umovy-vykorystannya',
    },
    '/ochrana-osobnych-udajov': {
      sk: '/ochrana-osobnych-udajov',
      en: '/privacy-policy',

      uk: '/zakhyst-danykh',
    },
    '/reklamacny-poriadok': {
      sk: '/reklamacny-poriadok',
      en: '/complaints-procedure',

      uk: '/reklamatsiynyy-poryadok',
    },
    '/doprava-a-platba': {
      sk: '/doprava-a-platba',
      en: '/shipping-and-payment',

      uk: '/dostavka-ta-oplata',
    },
    '/odstupenie-od-zmluvy': {
      sk: '/odstupenie-od-zmluvy',
      en: '/withdrawal-from-contract',

      uk: '/vidmova-vid-dohovoru',
    },
    '/cookies': { sk: '/cookies', en: '/cookies', uk: '/cookies' },
    '/vyhlasenie-o-pristupnosti': {
      sk: '/vyhlasenie-o-pristupnosti',
      en: '/accessibility-statement',

      uk: '/deklaratsiya-dostupnosti',
    },
    '/riesenie-sporov': {
      sk: '/riesenie-sporov',
      en: '/dispute-resolution',

      uk: '/vyrishennya-sporiv',
    },
    // Category tree, resolved against CategoryTranslation.slug per segment (phase 2).
    '/[...categoryPath]': '/[...categoryPath]',
  },
});

export type AppPathnames = keyof typeof routing.pathnames;
export type Locale = (typeof routing.locales)[number];
