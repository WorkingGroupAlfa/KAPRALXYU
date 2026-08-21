import type { FulfillmentKind, VatRateKind } from '@prisma/client';
import type { L10n } from '../types.js';

/** Slovak VAT rates valid from 1 Jan 2025. OSS rates for other countries are added when needed. */
export const vatRates: Array<{
  countryCode: string;
  kind: VatRateKind;
  rateBp: number;
  validFrom: Date;
}> = [
  {
    countryCode: 'SK',
    kind: 'STANDARD',
    rateBp: 2300,
    validFrom: new Date('2025-01-01T00:00:00Z'),
  },
  { countryCode: 'SK', kind: 'REDUCED', rateBp: 1900, validFrom: new Date('2025-01-01T00:00:00Z') },
  {
    countryCode: 'SK',
    kind: 'SUPER_REDUCED',
    rateBp: 500,
    validFrom: new Date('2025-01-01T00:00:00Z'),
  },
];

export interface SeedShippingMethod {
  key: string;
  fulfillmentKind: FulfillmentKind;
  name: L10n;
  description: L10n;
  freeAboveCents?: number;
  minLeadDays: number;
  maxLeadDays: number;
  sortOrder: number;
  rates: Array<{ maxWeightGrams: number | null; priceCents: number }>;
}

export const shippingMethods: SeedShippingMethod[] = [
  {
    key: 'courier-parcel',
    fulfillmentKind: 'PARCEL',
    name: {
      sk: 'Kuriér (balík do 30 kg)',
      en: 'Courier (parcel up to 30 kg)',
      de: 'Kurier (Paket bis 30 kg)',
      uk: 'Кур’єр (посилка до 30 кг)',
    },
    description: {
      sk: 'Doručenie na adresu do 2–4 pracovných dní. Zdarma pri objednávke nad 500 €.',
      en: 'Delivery to your address in 2–4 working days. Free for orders over €500.',
      de: 'Zustellung an Ihre Adresse in 2–4 Werktagen. Kostenlos ab 500 € Bestellwert.',
      uk: 'Доставка на адресу за 2–4 робочі дні. Безкоштовно при замовленні понад 500 €.',
    },
    freeAboveCents: 50000,
    minLeadDays: 2,
    maxLeadDays: 4,
    sortOrder: 10,
    rates: [
      { maxWeightGrams: 5000, priceCents: 490 },
      { maxWeightGrams: 30000, priceCents: 890 },
    ],
  },
  {
    key: 'pickup-point',
    fulfillmentKind: 'PARCEL',
    name: {
      sk: 'Výdajné miesto Packeta (do 10 kg)',
      en: 'Packeta pick-up point (up to 10 kg)',
      de: 'Packeta-Abholstelle (bis 10 kg)',
      uk: 'Пункт видачі Packeta (до 10 кг)',
    },
    description: {
      sk: 'Vyzdvihnutie na jednom z 4 000 miest do 2–3 pracovných dní. Pre príslušenstvo a drobný tovar.',
      en: 'Collect at one of 4,000 points in 2–3 working days. For accessories and small items.',
      de: 'Abholung an einer von 4.000 Stellen in 2–3 Werktagen. Für Zubehör und Kleinteile.',
      uk: 'Отримання в одному з 4 000 пунктів за 2–3 робочі дні. Для аксесуарів і дрібних товарів.',
    },
    freeAboveCents: 50000,
    minLeadDays: 2,
    maxLeadDays: 3,
    sortOrder: 20,
    rates: [{ maxWeightGrams: 10000, priceCents: 350 }],
  },
  {
    key: 'pallet',
    fulfillmentKind: 'PALLET',
    name: {
      sk: 'Paletová preprava (klimatizácie, tepelné čerpadlá)',
      en: 'Pallet freight (air conditioners, heat pumps)',
      de: 'Palettenversand (Klimaanlagen, Wärmepumpen)',
      uk: 'Палетна доставка (кондиціонери, теплові насоси)',
    },
    description: {
      sk: 'Doručenie na paletu pred dom do 2–4 pracovných dní; kuriér zavolá deň vopred. Zdarma pri objednávke s montážou.',
      en: 'Pallet delivery to the kerb in 2–4 working days; the driver calls a day ahead. Free with an installation order.',
      de: 'Palettenzustellung bis Bordsteinkante in 2–4 Werktagen; der Fahrer ruft am Vortag an. Kostenlos bei Bestellung mit Montage.',
      uk: 'Доставка палети до будинку за 2–4 робочі дні; водій телефонує напередодні. Безкоштовно при замовленні з монтажем.',
    },
    minLeadDays: 2,
    maxLeadDays: 4,
    sortOrder: 30,
    rates: [
      { maxWeightGrams: 60000, priceCents: 2900 },
      { maxWeightGrams: null, priceCents: 4900 },
    ],
  },
  {
    key: 'pickup-store',
    fulfillmentKind: 'PICKUP',
    name: {
      sk: 'Osobný odber v sklade',
      en: 'Collect from our warehouse',
      de: 'Selbstabholung im Lager',
      uk: 'Самовивіз зі складу',
    },
    description: {
      sk: 'Zdarma, pripravené na odber nasledujúci pracovný deň. Po–Pi 8:00–16:00.',
      en: 'Free, ready the next working day. Mon–Fri 8:00–16:00.',
      de: 'Kostenlos, abholbereit am nächsten Werktag. Mo–Fr 8:00–16:00.',
      uk: 'Безкоштовно, готово до видачі наступного робочого дня. Пн–Пт 8:00–16:00.',
    },
    minLeadDays: 1,
    maxLeadDays: 1,
    sortOrder: 40,
    rates: [{ maxWeightGrams: null, priceCents: 0 }],
  },
  {
    key: 'service-visit',
    fulfillmentKind: 'SERVICE_VISIT',
    name: {
      sk: 'Výjazd montážnej brigády',
      en: 'Installation team visit',
      de: 'Anfahrt des Montageteams',
      uk: 'Виїзд монтажної бригади',
    },
    description: {
      sk: 'Zariadenie privezie montážna brigáda v deň montáže. Termín dohodneme telefonicky.',
      en: 'The installation team brings the unit on the day of installation. Date agreed by phone.',
      de: 'Das Montageteam bringt das Gerät am Montagetag mit. Termin nach telefonischer Absprache.',
      uk: 'Пристрій привезе монтажна бригада в день монтажу. Термін узгоджуємо телефоном.',
    },
    minLeadDays: 3,
    maxLeadDays: 10,
    sortOrder: 50,
    rates: [{ maxWeightGrams: null, priceCents: 0 }],
  },
];

/** Admin-editable settings; values here are the initial defaults. */
export const settings: Array<{ key: string; value: unknown }> = [
  { key: 'policy.version', value: '2026-08' },
  { key: 'checkout.codFeeCents', value: 290 },
  { key: 'checkout.codMaxTotalCents', value: 200000 },
  { key: 'checkout.reservationTtlMinutes', value: 30 },
  // Installation tariff — mirrors DEFAULT_INSTALLATION_TARIFF in @karpan/shared (all 8 keys editable in admin).
  { key: 'installation.baseCents', value: 32000 },
  { key: 'installation.includedPipeLengthM', value: 3 },
  { key: 'installation.extraMetreCents', value: 2500 },
  { key: 'installation.materialsCents', value: 9500 },
  { key: 'installation.extraMetreMaterialCents', value: 1500 },
  { key: 'installation.floorSurchargeCents', value: 9000 },
  { key: 'installation.floorSurchargeFrom', value: 3 },
  { key: 'installation.condensatePumpCents', value: 12000 },
];
