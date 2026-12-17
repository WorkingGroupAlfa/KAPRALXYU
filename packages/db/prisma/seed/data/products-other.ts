import type { SeedProduct } from '../types.js';
import { withUk } from './products-uk.js';

/** Installation service (the demo AC, heat-pump and accessory products were removed; the shop sells the Daikin & Samsung catalogue, see products-catalog.ts). */
const installService: SeedProduct = {
  sku: 'SRV-INST-SPLIT-3M',
  type: 'SERVICE',
  categorySlug: 'sluzby',
  fulfillmentKind: 'SERVICE_VISIT',
  stockPolicy: 'ON_DEMAND',
  warrantyMonths: 24,
  requiresCertifiedInstall: false,
  translations: withUk('SRV-INST-SPLIT-3M', {
    sk: {
      name: 'Montáž nástennej klimatizácie do 3 m potrubia',
      slug: 'montaz-nastennej-klimatizacie-do-3-m',
      shortDescription:
        'Štandardná montáž split klimatizácie certifikovaným technikom: do 3 m potrubia, uvedenie do prevádzky, zaškolenie, záručný list.',
      descriptionHtml:
        '<p>Cena zahŕňa prácu dvoch technikov s certifikátom na F-plyny, montáž vnútornej a vonkajšej jednotky (do 2. poschodia bez plošiny), prepojenie potrubím do 3 m, vákuovanie okruhu, tlakovú skúšku, uvedenie do prevádzky a zaškolenie. Materiál (potrubie, konzola, odvod kondenzátu, lišta) sa účtuje samostatne podľa montážnej sady.</p><p>Príplatky: každý ďalší meter potrubia 25 €, práca z plošiny alebo lešenia od 90 €, čerpadlo kondenzátu 120 €. Termín dohodneme telefonicky do 2 pracovných dní od objednávky.</p>',
      metaTitle: 'Montáž klimatizácie do 3 m — certifikovaná firma',
      metaDescription:
        'Montáž nástennej split klimatizácie certifikovanými technikmi: do 3 m potrubia, vákuovanie, uvedenie do prevádzky, záručný list. 320 € s DPH.',
      uspBullets: [
        'Technici s certifikátom na F-plyny',
        'Vákuovanie a tlaková skúška',
        'Uvedenie do prevádzky a zaškolenie',
        'Záručný list výrobcu',
      ],
    },
    en: {
      name: 'Installation of a wall-mounted air conditioner, up to 3 m of piping',
      slug: 'installation-wall-mounted-air-conditioner-up-to-3-m',
      shortDescription:
        'Standard split installation by a certified technician: up to 3 m of piping, commissioning, training, warranty certificate.',
      descriptionHtml:
        '<p>The price covers two F-gas certified technicians, mounting of the indoor and outdoor unit (up to the 2nd floor without a lift platform), piping up to 3 m, vacuuming, pressure test, commissioning and training. Materials (piping, bracket, condensate drain, trunking) are charged separately per installation kit.</p><p>Surcharges: each additional metre of piping €25, work from a platform or scaffold from €90, condensate pump €120. We agree the date by phone within 2 working days of the order.</p>',
      metaTitle: 'Air-conditioner installation up to 3 m — certified company',
      metaDescription:
        'Installation of a wall-mounted split by certified technicians: up to 3 m of piping, vacuuming, commissioning, warranty certificate. €320 incl. VAT.',
      uspBullets: [
        'F-gas certified technicians',
        'Vacuuming and pressure test',
        'Commissioning and training',
        'Manufacturer warranty certificate',
      ],
    },
    de: {
      name: 'Montage eines Wand-Klimageräts bis 3 m Leitung',
      slug: 'montage-wand-klimageraet-bis-3-m',
      shortDescription:
        'Standardmontage einer Splitanlage durch zertifizierten Techniker: bis 3 m Leitung, Inbetriebnahme, Einweisung, Garantieschein.',
      descriptionHtml:
        '<p>Der Preis umfasst zwei F-Gas-zertifizierte Techniker, Montage von Innen- und Außengerät (bis 2. Stock ohne Hebebühne), Leitung bis 3 m, Evakuieren, Druckprüfung, Inbetriebnahme und Einweisung. Material (Leitungen, Konsole, Kondensatablauf, Kanal) wird separat nach Montageset berechnet.</p><p>Zuschläge: jeder weitere Meter Leitung 25 €, Arbeit von Bühne oder Gerüst ab 90 €, Kondensatpumpe 120 €. Den Termin vereinbaren wir telefonisch innerhalb von 2 Werktagen nach Bestellung.</p>',
      metaTitle: 'Klimaanlagen-Montage bis 3 m — zertifizierter Betrieb',
      metaDescription:
        'Montage eines Wand-Splitgeräts durch zertifizierte Techniker: bis 3 m Leitung, Evakuieren, Inbetriebnahme, Garantieschein. 320 € inkl. MwSt.',
      uspBullets: [
        'F-Gas-zertifizierte Techniker',
        'Evakuieren und Druckprüfung',
        'Inbetriebnahme und Einweisung',
        'Garantieschein des Herstellers',
      ],
    },
  }),
  attributes: [
    { groupKey: 'general', attrKey: 'included_pipe_length', unit: 'm', value: 3 },
    { groupKey: 'general', attrKey: 'extra_metre_price', unit: '€', value: 25 },
    { groupKey: 'general', attrKey: 'duration', unit: 'h', value: '4 – 6' },
    {
      groupKey: 'general',
      attrKey: 'team',
      value: {
        sk: '2 certifikovaní technici',
        en: '2 certified technicians',
        uk: '2 сертифіковані техніки',
        de: '2 zertifizierte Techniker',
      },
    },
  ],
  variants: [
    {
      sku: 'SRV-INST-SPLIT-3M',
      priceCents: 32000,
      costCents: 18000,
      vatRateBp: 2300,
      isDefault: true,
      inventory: { quantityOnHand: 0, reorderPoint: 0, leadTimeDays: 5 },
    },
  ],
  documents: [],
  media: {
    main: {
      alt: {
        sk: 'Montáž klimatizácie',
        en: 'Air-conditioner installation',
        uk: 'Монтаж кондиціонера',
        de: 'Klimaanlagen-Montage',
      },
    },
  },
};

export const otherProducts: SeedProduct[] = [installService];
