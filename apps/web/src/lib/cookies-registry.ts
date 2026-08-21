/**
 * Cookie registry — single source of truth for the cookie policy table (name, purpose,
 * lifetime, owner, category). The policy page (phase 5) and the admin overview render from here;
 * nothing about cookies is written by hand elsewhere.
 */
import type { AppLocale } from '@karpan/shared';
export type CookieCategory = 'NECESSARY' | 'FUNCTIONAL' | 'ANALYTICS' | 'MARKETING';

export interface CookieEntry {
  name: string;
  category: CookieCategory;
  provider: 'first-party' | 'Stripe' | 'Google';
  lifetime: string;
  purpose: Record<AppLocale, string>;
  storage: 'cookie' | 'localStorage' | 'sessionStorage';
}

export const COOKIE_REGISTRY: CookieEntry[] = [
  {
    name: 'NEXT_LOCALE',
    category: 'NECESSARY',
    provider: 'first-party',
    lifetime: '1 rok',
    storage: 'cookie',
    purpose: {
      sk: 'Zapamätá zvolený jazyk stránky.',
      en: 'Remembers the chosen site language.',
      de: 'Merkt sich die gewählte Sprache.',
      uk: 'Запам’ятовує обрану мову сайту.',
    },
  },
  {
    name: 'karpan_cart',
    category: 'NECESSARY',
    provider: 'first-party',
    lifetime: '30 dní',
    storage: 'cookie',
    purpose: {
      sk: 'Identifikuje váš košík (náhodný token, bez osobných údajov).',
      en: 'Identifies your cart (random token, no personal data).',
      de: 'Identifiziert Ihren Warenkorb (Zufallstoken, keine personenbezogenen Daten).',
      uk: 'Ідентифікує ваш кошик (випадковий токен, без персональних даних).',
    },
  },
  {
    name: 'karpan_admin',
    category: 'NECESSARY',
    provider: 'first-party',
    lifetime: '12 hodín',
    storage: 'cookie',
    purpose: {
      sk: 'Prihlásenie do administrácie (len zamestnanci).',
      en: 'Admin login session (staff only).',
      de: 'Anmeldesitzung der Administration (nur Mitarbeiter).',
      uk: 'Вхід до адміністрації (лише для персоналу).',
    },
  },
  {
    name: 'karpan_consent',
    category: 'NECESSARY',
    provider: 'first-party',
    lifetime: '12 mesiacov',
    storage: 'cookie',
    purpose: {
      sk: 'Uchováva vaše rozhodnutie o cookies a verziu zásad.',
      en: 'Stores your cookie decision and the policy version.',
      de: 'Speichert Ihre Cookie-Entscheidung und die Richtlinienversion.',
      uk: 'Зберігає ваше рішення щодо cookies та версію політики.',
    },
  },
  {
    name: 'karpan_price_mode',
    category: 'NECESSARY',
    provider: 'first-party',
    lifetime: '1 rok',
    storage: 'cookie',
    purpose: {
      sk: 'Vaša voľba zobrazenia cien s DPH / bez DPH (B2B).',
      en: 'Your choice of price display with / without VAT (B2B).',
      de: 'Ihre Wahl der Preisanzeige mit / ohne MwSt. (B2B).',
      uk: 'Ваш вибір відображення цін з ПДВ / без ПДВ (B2B).',
    },
  },
  {
    name: 'karpan.compare / karpan.sizing.last / karpan.locale.chosen',
    category: 'NECESSARY',
    provider: 'first-party',
    lifetime: 'do vymazania',
    storage: 'localStorage',
    purpose: {
      sk: 'Ukladá sa iba vtedy, keď funkciu použijete: zoznam porovnávaných produktov, posledný výpočet výkonu, potvrdenie voľby jazyka. Bez osobných údajov.',
      en: 'Stored only when you use the feature: comparison list, last sizing result, language choice. No personal data.',
      de: 'Wird nur gespeichert, wenn Sie die Funktion nutzen: Vergleichsliste, letzte Leistungsberechnung, Sprachwahl. Keine personenbezogenen Daten.',
      uk: 'Зберігається лише тоді, коли ви користуєтеся функцією: список порівняння, останній розрахунок потужності, підтвердження вибору мови. Без персональних даних.',
    },
  },
  {
    name: '__stripe_mid, __stripe_sid',
    category: 'NECESSARY',
    provider: 'Stripe',
    lifetime: '1 rok / 30 minút',
    storage: 'cookie',
    purpose: {
      sk: 'Prevencia podvodov pri platbe kartou; nastavuje sa až na stránke platby.',
      en: 'Card-payment fraud prevention; set only on the payment page.',
      de: 'Betrugsprävention bei Kartenzahlung; nur auf der Zahlungsseite gesetzt.',
      uk: 'Запобігання шахрайству під час оплати карткою; встановлюється лише на сторінці оплати.',
    },
  },
  {
    name: '_ga, _ga_*',
    category: 'ANALYTICS',
    provider: 'Google',
    lifetime: '2 roky',
    storage: 'cookie',
    purpose: {
      sk: 'Anonymná štatistika návštevnosti (Google Analytics 4) — len so súhlasom.',
      en: 'Anonymous traffic statistics (Google Analytics 4) — with consent only.',
      de: 'Anonyme Besucherstatistik (Google Analytics 4) — nur mit Einwilligung.',
      uk: 'Анонімна статистика відвідуваності (Google Analytics 4) — лише за згодою.',
    },
  },
  {
    name: '_gcl_au',
    category: 'MARKETING',
    provider: 'Google',
    lifetime: '90 dní',
    storage: 'cookie',
    purpose: {
      sk: 'Meranie konverzií reklamy (Google Ads) — len so súhlasom.',
      en: 'Ad conversion measurement (Google Ads) — with consent only.',
      de: 'Messung von Werbekonversionen (Google Ads) — nur mit Einwilligung.',
      uk: 'Вимірювання конверсій реклами (Google Ads) — лише за згодою.',
    },
  },
];
