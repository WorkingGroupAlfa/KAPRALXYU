import type { SeedProduct } from '../types.js';
import { splitAc } from './product-factory.js';
import { withUk } from './products-uk.js';

/** Design-line split with colour variants: demonstrates ProductVariant + VariantOptionValue. */
const lnBase = splitAc({
  sku: 'MIT-MSZ-LN35VG2',
  brandSlug: 'mitsubishi-electric',
  indoorModel: 'MSZ-LN35VG2',
  outdoorModel: 'MUZ-LN35VG2',
  coolingKw: 3.5,
  coolingRangeKw: [0.8, 4.0],
  heatingKw: 4.0,
  heatingRangeKw: [1.0, 6.3],
  areaM2: [25, 35],
  classCooling: 'APPP',
  classHeating: 'APPP',
  seer: 10.5,
  scop: 5.2,
  annualCoolingKwh: 117,
  annualHeatingKwh: 915,
  noiseIndoorDb: [19, 42],
  noiseOutdoorDb: 46,
  refrigerantChargeKg: 1.0,
  operatingTemp: [-25, 46],
  maxPipeLengthM: 20,
  maxHeightDiffM: 12,
  indoorMm: [307, 890, 233],
  indoorKg: 13.5,
  outdoorMm: [550, 800, 285],
  outdoorKg: 35,
  hasWifi: true,
  wifiNote: {
    sk: 'Áno, vstavaný modul (aplikácia MELCloud)',
    en: 'Yes, built-in (MELCloud app)',
    uk: 'Так, вбудований модуль (застосунок MELCloud)',
    de: 'Ja, integriert (MELCloud-App)',
  },
  filterNote: {
    sk: 'Plasma Quad Plus (baktérie, vírusy, alergény, PM2,5)',
    en: 'Plasma Quad Plus (bacteria, viruses, allergens, PM2.5)',
    uk: 'Plasma Quad Plus (бактерії, віруси, алергени, PM2,5)',
    de: 'Plasma Quad Plus (Bakterien, Viren, Allergene, PM2,5)',
  },
  priceCents: 169000,
  costCents: 118000,
  stock: { onHand: 2, reorderPoint: 1, leadTimeDays: 5 },
  translations: withUk('MIT-MSZ-LN35VG2', {
    sk: {
      name: 'Mitsubishi Electric MSZ-LN35VG2 Diamond 3,5 kW',
      slug: 'mitsubishi-electric-msz-ln35vg2-diamond-3-5-kw',
      shortDescription:
        'Dizajnová rada Diamond: SEER 10,5, kúrenie do −25 °C, filtrácia Plasma Quad Plus. Dve farby vnútornej jednotky.',
      descriptionHtml:
        '<p>MSZ-LN Diamond je vlajková nástenná jednotka Mitsubishi Electric. SEER 10,5 a SCOP 5,2 ju radia medzi najúspornejšie klimatizácie na trhu; vonkajšia jednotka kúri až do −25 °C, takže funguje ako plnohodnotné kúrenie aj v horských oblastiach.</p><p>Filtrácia Plasma Quad Plus zachytáva baktérie, vírusy, alergény aj prachové častice PM2,5. Snímač 3D i-see sleduje rozloženie teploty v miestnosti a smeruje vzduch tam, kde je potrebný. Vnútornú jednotku dodávame v perlovo bielom alebo onyxovo čiernom prevedení.</p>',
      metaTitle: 'Mitsubishi Electric MSZ-LN35VG2 Diamond 3,5 kW — dizajnová klimatizácia',
      metaDescription:
        'Mitsubishi Electric MSZ-LN35VG2 Diamond 3,5 kW pre 25–35 m². SEER 10,5, SCOP 5,2, kúri do −25 °C, Plasma Quad Plus, wifi. Biela alebo čierna.',
      uspBullets: [
        'SEER 10,5 — najúspornejšia vo svojej triede',
        'Kúri do −25 °C',
        'Filtrácia Plasma Quad Plus',
        'Perlovo biela alebo onyxovo čierna',
      ],
    },
    en: {
      name: 'Mitsubishi Electric MSZ-LN35VG2 Diamond 3.5 kW',
      slug: 'mitsubishi-electric-msz-ln35vg2-diamond-3-5-kw',
      shortDescription:
        'Diamond design range: SEER 10.5, heating to −25 °C, Plasma Quad Plus filtration. Two indoor-unit colours.',
      descriptionHtml:
        "<p>MSZ-LN Diamond is Mitsubishi Electric's flagship wall unit. SEER 10.5 and SCOP 5.2 place it among the most efficient air conditioners on the market; the outdoor unit heats down to −25 °C, so it works as full heating even in mountain areas.</p><p>Plasma Quad Plus filtration captures bacteria, viruses, allergens and PM2.5 particles. The 3D i-see sensor maps room temperature and directs air where it is needed. The indoor unit comes in pearl white or onyx black.</p>",
      metaTitle: 'Mitsubishi Electric MSZ-LN35VG2 Diamond 3.5 kW — design air conditioner',
      metaDescription:
        'Mitsubishi Electric MSZ-LN35VG2 Diamond 3.5 kW for 25–35 m². SEER 10.5, SCOP 5.2, heats to −25 °C, Plasma Quad Plus, wifi. White or black.',
      uspBullets: [
        'SEER 10.5 — most efficient in its class',
        'Heats down to −25 °C',
        'Plasma Quad Plus filtration',
        'Pearl white or onyx black',
      ],
    },
    de: {
      name: 'Mitsubishi Electric MSZ-LN35VG2 Diamond 3,5 kW',
      slug: 'mitsubishi-electric-msz-ln35vg2-diamond-3-5-kw',
      shortDescription:
        'Designreihe Diamond: SEER 10,5, Heizen bis −25 °C, Filterung Plasma Quad Plus. Zwei Farben des Innengeräts.',
      descriptionHtml:
        '<p>MSZ-LN Diamond ist das Flaggschiff unter den Wandgeräten von Mitsubishi Electric. SEER 10,5 und SCOP 5,2 machen es zu einer der sparsamsten Klimaanlagen am Markt; das Außengerät heizt bis −25 °C und taugt damit auch in Berglagen als vollwertige Heizung.</p><p>Die Filterung Plasma Quad Plus erfasst Bakterien, Viren, Allergene und Feinstaub PM2,5. Der 3D-i-see-Sensor erfasst die Temperaturverteilung im Raum und lenkt die Luft dorthin, wo sie gebraucht wird. Das Innengerät liefern wir in Perlweiß oder Onyxschwarz.</p>',
      metaTitle: 'Mitsubishi Electric MSZ-LN35VG2 Diamond 3,5 kW — Design-Klimagerät',
      metaDescription:
        'Mitsubishi Electric MSZ-LN35VG2 Diamond 3,5 kW für 25–35 m². SEER 10,5, SCOP 5,2, heizt bis −25 °C, Plasma Quad Plus, WLAN. Weiß oder Schwarz.',
      uspBullets: [
        'SEER 10,5 — sparsamste ihrer Klasse',
        'Heizt bis −25 °C',
        'Filterung Plasma Quad Plus',
        'Perlweiß oder Onyxschwarz',
      ],
    },
  }),
});

const lnDiamond: SeedProduct = {
  ...lnBase,
  variants: [
    {
      sku: 'MIT-MSZ-LN35VG2W',
      priceCents: 169000,
      costCents: 118000,
      vatRateBp: 2300,
      recyclingFeeCents: 250,
      isDefault: true,
      options: [
        {
          optionKey: 'color',
          value: { sk: 'Perlovo biela', en: 'Pearl white', de: 'Perlweiß', uk: 'Перлово-білий' },
        },
      ],
      inventory: { quantityOnHand: 2, reorderPoint: 1, leadTimeDays: 5 },
    },
    {
      sku: 'MIT-MSZ-LN35VG2B',
      priceCents: 169000,
      costCents: 118000,
      vatRateBp: 2300,
      recyclingFeeCents: 250,
      options: [
        {
          optionKey: 'color',
          value: { sk: 'Onyxovo čierna', en: 'Onyx black', de: 'Onyxschwarz', uk: 'Онікс чорний' },
        },
      ],
      inventory: { quantityOnHand: 0, reorderPoint: 1, leadTimeDays: 10 },
    },
  ],
};

const heatPump: SeedProduct = {
  sku: 'DAI-EBLA09D3V3',
  type: 'PHYSICAL',
  brandSlug: 'daikin',
  categorySlug: 'tepelne-cerpadla',
  fulfillmentKind: 'PALLET',
  stockPolicy: 'ON_DEMAND',
  warrantyMonths: 60,
  requiresCertifiedInstall: true,
  isFeatured: true,
  weightGrams: 140000,
  dimensionsMm: { length: 1270, width: 400, height: 900 },
  energy: { heating: 'APPP', scaleTop: 'APPP', scaleBottom: 'D', scop: 4.6 },
  capacity: { heatingKw: 9.0, areaMinM2: 120, areaMaxM2: 200 },
  noise: { outdoorDb: 44 },
  refrigerant: { type: 'R32', chargeKg: 3.6, gwp: 675 },
  operatingTemp: { minC: -25, maxC: 35 },
  isInverter: true,
  hasWifi: true,
  translations: withUk('DAI-EBLA09D3V3', {
    sk: {
      name: 'Daikin Altherma 3 M 9 kW — tepelné čerpadlo vzduch–voda',
      slug: 'daikin-altherma-3-m-9-kw-tepelne-cerpadlo',
      shortDescription:
        'Monoblokové tepelné čerpadlo 9 kW pre rodinný dom 120–200 m². A+++ pri 35 °C, kúri do −25 °C, bez chladiaceho okruhu v dome.',
      descriptionHtml:
        '<p>Daikin Altherma 3 M je monoblokové tepelné čerpadlo vzduch–voda: celý chladiaci okruh je vo vonkajšej jednotke a do domu vedie len voda. Výkon 9 kW pokryje bežný zateplený rodinný dom 120–200 m² s podlahovým kúrením alebo nízkoteplotnými radiátormi. Pri výstupnej teplote 35 °C dosahuje triedu A+++ (SCOP 4,6), pri 55 °C triedu A++.</p><p>Vonkajšia jednotka pracuje do −25 °C a vie pripravovať teplú vodu do zásobníka. Ovládanie cez aplikáciu Onecta. Zariadenie je predplnené chladivom R32 (3,6 kg) a uvádza ho do prevádzky výhradne certifikovaná firma; cena montáže sa určuje po obhliadke.</p>',
      metaTitle: 'Daikin Altherma 3 M 9 kW — tepelné čerpadlo vzduch–voda s montážou',
      metaDescription:
        'Daikin Altherma 3 M EBLA09D3V3 9 kW pre domy 120–200 m². Monoblok, A+++, kúri do −25 °C, R32. Návrh výkonu a montáž certifikovanou firmou.',
      uspBullets: [
        'Pre domy 120–200 m²',
        'Monoblok — v dome len voda, žiadne chladivo',
        'A+++ pri 35 °C, kúri do −25 °C',
        'Podklady k dotácii Obnov dom',
      ],
    },
    en: {
      name: 'Daikin Altherma 3 M 9 kW — air-to-water heat pump',
      slug: 'daikin-altherma-3-m-9-kw-heat-pump',
      shortDescription:
        'Monobloc 9 kW heat pump for a 120–200 m² family home. A+++ at 35 °C, heats down to −25 °C, no refrigerant circuit inside the house.',
      descriptionHtml:
        '<p>Daikin Altherma 3 M is a monobloc air-to-water heat pump: the whole refrigerant circuit sits in the outdoor unit and only water enters the house. 9 kW covers a typical insulated family home of 120–200 m² with underfloor heating or low-temperature radiators. At a 35 °C flow temperature it reaches class A+++ (SCOP 4.6), at 55 °C class A++.</p><p>The outdoor unit works down to −25 °C and can heat domestic hot water in a cylinder. Control via the Onecta app. The unit is pre-charged with R32 (3.6 kg) and is commissioned exclusively by a certified company; installation is priced after a site survey.</p>',
      metaTitle: 'Daikin Altherma 3 M 9 kW — air-to-water heat pump with installation',
      metaDescription:
        'Daikin Altherma 3 M EBLA09D3V3 9 kW for homes of 120–200 m². Monobloc, A+++, heats to −25 °C, R32. Capacity design and certified installation.',
      uspBullets: [
        'For homes of 120–200 m²',
        'Monobloc — only water indoors, no refrigerant',
        'A+++ at 35 °C, heats down to −25 °C',
        'Paperwork for the Obnov dom subsidy',
      ],
    },
    de: {
      name: 'Daikin Altherma 3 M 9 kW — Luft-Wasser-Wärmepumpe',
      slug: 'daikin-altherma-3-m-9-kw-waermepumpe',
      shortDescription:
        'Monoblock-Wärmepumpe mit 9 kW für Einfamilienhäuser mit 120–200 m². A+++ bei 35 °C, heizt bis −25 °C, kein Kältekreis im Haus.',
      descriptionHtml:
        '<p>Daikin Altherma 3 M ist eine Monoblock-Luft-Wasser-Wärmepumpe: Der gesamte Kältekreis sitzt im Außengerät, ins Haus führt nur Wasser. 9 kW decken ein übliches gedämmtes Einfamilienhaus mit 120–200 m² mit Fußbodenheizung oder Niedertemperatur-Heizkörpern ab. Bei 35 °C Vorlauf erreicht sie Klasse A+++ (SCOP 4,6), bei 55 °C Klasse A++.</p><p>Das Außengerät arbeitet bis −25 °C und kann Warmwasser in einem Speicher bereiten. Steuerung über die Onecta-App. Das Gerät ist mit R32 vorbefüllt (3,6 kg) und wird ausschließlich von einem zertifizierten Betrieb in Betrieb genommen; die Montage wird nach Besichtigung kalkuliert.</p>',
      metaTitle: 'Daikin Altherma 3 M 9 kW — Luft-Wasser-Wärmepumpe mit Montage',
      metaDescription:
        'Daikin Altherma 3 M EBLA09D3V3 9 kW für Häuser mit 120–200 m². Monoblock, A+++, heizt bis −25 °C, R32. Leistungsauslegung und zertifizierte Montage.',
      uspBullets: [
        'Für Häuser mit 120–200 m²',
        'Monoblock — im Haus nur Wasser, kein Kältemittel',
        'A+++ bei 35 °C, heizt bis −25 °C',
        'Unterlagen für die Förderung Obnov dom',
      ],
    },
  }),
  attributes: [
    { groupKey: 'general', attrKey: 'model', value: 'EBLA09D3V3' },
    {
      groupKey: 'general',
      attrKey: 'type',
      value: {
        sk: 'Monoblok vzduch–voda, 1-fázový',
        en: 'Monobloc air-to-water, single-phase',
        uk: 'Моноблок повітря–вода, 1-фазний',
        de: 'Monoblock Luft-Wasser, einphasig',
      },
    },
    { groupKey: 'power', attrKey: 'heating_capacity_a7w35', unit: 'kW', value: '9.00' },
    { groupKey: 'power', attrKey: 'heating_capacity_a-7w35', unit: 'kW', value: '8.60' },
    { groupKey: 'power', attrKey: 'recommended_area', unit: 'm²', value: '120 – 200' },
    { groupKey: 'efficiency', attrKey: 'energy_class_35', value: 'A+++' },
    { groupKey: 'efficiency', attrKey: 'energy_class_55', value: 'A++' },
    { groupKey: 'efficiency', attrKey: 'scop_35', value: '4.60' },
    { groupKey: 'efficiency', attrKey: 'scop_55', value: '3.30' },
    { groupKey: 'efficiency', attrKey: 'max_flow_temp', unit: '°C', value: 65 },
    { groupKey: 'noise', attrKey: 'noise_outdoor', unit: 'dB(A)', value: 44 },
    { groupKey: 'noise', attrKey: 'noise_outdoor_night', unit: 'dB(A)', value: 39 },
    { groupKey: 'refrigerant', attrKey: 'refrigerant_type', value: 'R32' },
    { groupKey: 'refrigerant', attrKey: 'refrigerant_gwp', value: 675 },
    { groupKey: 'refrigerant', attrKey: 'refrigerant_charge', unit: 'kg', value: '3.60' },
    { groupKey: 'refrigerant', attrKey: 'co2_equivalent', unit: 't', value: '2.43' },
    { groupKey: 'refrigerant', attrKey: 'operating_range', unit: '°C', value: '-25 … +35' },
    {
      groupKey: 'dimensions',
      attrKey: 'outdoor_dimensions',
      unit: 'mm',
      value: '870 × 1 210 × 400',
    },
    { groupKey: 'dimensions', attrKey: 'outdoor_weight', unit: 'kg', value: 130 },
    {
      groupKey: 'features',
      attrKey: 'inverter',
      value: { sk: 'Áno', en: 'Yes', de: 'Ja', uk: 'Так' },
    },
    {
      groupKey: 'features',
      attrKey: 'wifi',
      value: {
        sk: 'Áno, aplikácia Onecta',
        en: 'Yes, Onecta app',
        de: 'Ja, Onecta-App',
        uk: 'Так, застосунок Onecta',
      },
    },
    {
      groupKey: 'features',
      attrKey: 'dhw',
      value: {
        sk: 'Áno, s externým zásobníkom',
        en: 'Yes, with external cylinder',
        uk: 'Так, із зовнішнім бойлером',
        de: 'Ja, mit externem Speicher',
      },
    },
    {
      groupKey: 'features',
      attrKey: 'cooling',
      value: {
        sk: 'Áno (reverzibilné)',
        en: 'Yes (reversible)',
        de: 'Ja (reversibel)',
        uk: 'Так (реверсивний)',
      },
    },
  ],
  variants: [
    {
      sku: 'DAI-EBLA09D3V3',
      priceCents: 699000,
      costCents: 512000,
      vatRateBp: 2300,
      recyclingFeeCents: 850,
      isDefault: true,
      inventory: { quantityOnHand: 0, reorderPoint: 0, leadTimeDays: 21 },
    },
  ],
  relations: [],
  documents: ['ENERGY_LABEL', 'DATASHEET', 'DECLARATION_CONFORMITY', 'MANUAL'],
  media: {
    main: {
      alt: {
        sk: 'Daikin Altherma 3 M — vonkajšia jednotka',
        en: 'Daikin Altherma 3 M — outdoor unit',
        uk: 'Daikin Altherma 3 M — зовнішній блок',
        de: 'Daikin Altherma 3 M — Außengerät',
      },
    },
    gallery: 2,
  },
};

const bracket: SeedProduct = {
  sku: 'ACC-BRK-450',
  type: 'PHYSICAL',
  categorySlug: 'prislusenstvo',
  fulfillmentKind: 'PARCEL',
  stockPolicy: 'TRACKED',
  warrantyMonths: 24,
  requiresCertifiedInstall: false,
  weightGrams: 3600,
  dimensionsMm: { length: 480, width: 120, height: 60 },
  translations: withUk('ACC-BRK-450', {
    sk: {
      name: 'Nástenná konzola pre vonkajšiu jednotku 450 mm, do 100 kg',
      slug: 'nastenna-konzola-vonkajsia-jednotka-450-mm',
      shortDescription:
        'Pozinkovaná konzola s antivibračnými podložkami pre vonkajšie jednotky do 100 kg. Súčasť štandardnej montáže.',
      descriptionHtml:
        '<p>Dvojramenná nástenná konzola z pozinkovanej ocele hrúbky 2 mm s dĺžkou ramena 450 mm. Nosnosť 100 kg pokryje všetky nástenné split jednotky do 7 kW. V balení sú antivibračné gumové podložky a kotviaci materiál do betónu a plnej tehly; do pórobetónu odporúčame chemickú kotvu.</p>',
      metaTitle: 'Nástenná konzola pre vonkajšiu jednotku klimatizácie 450 mm',
      metaDescription:
        'Pozinkovaná konzola 450 mm, nosnosť 100 kg, antivibračné podložky. Pre vonkajšie jednotky Daikin, Mitsubishi a ďalšie do 7 kW.',
      uspBullets: ['Nosnosť 100 kg', 'Pozinkovaná oceľ 2 mm', 'Antivibračné podložky v balení'],
    },
    en: {
      name: 'Wall bracket for outdoor unit 450 mm, up to 100 kg',
      slug: 'wall-bracket-outdoor-unit-450-mm',
      shortDescription:
        'Galvanised bracket with anti-vibration pads for outdoor units up to 100 kg. Part of the standard installation.',
      descriptionHtml:
        '<p>Two-arm wall bracket made of 2 mm galvanised steel with 450 mm arms. The 100 kg rating covers every wall-mounted split outdoor unit up to 7 kW. The pack includes anti-vibration rubber pads and anchors for concrete and solid brick; for aerated concrete we recommend chemical anchors.</p>',
      metaTitle: 'Wall bracket for air-conditioner outdoor unit 450 mm',
      metaDescription:
        'Galvanised 450 mm bracket, 100 kg rating, anti-vibration pads. For Daikin, Mitsubishi and other outdoor units up to 7 kW.',
      uspBullets: ['100 kg rating', '2 mm galvanised steel', 'Anti-vibration pads included'],
    },
    de: {
      name: 'Wandkonsole für Außengerät 450 mm, bis 100 kg',
      slug: 'wandkonsole-aussengeraet-450-mm',
      shortDescription:
        'Verzinkte Konsole mit Schwingungsdämpfern für Außengeräte bis 100 kg. Teil der Standardmontage.',
      descriptionHtml:
        '<p>Zweiarmige Wandkonsole aus 2 mm verzinktem Stahl mit 450 mm Armlänge. Die Tragkraft von 100 kg deckt alle Wand-Split-Außengeräte bis 7 kW ab. Im Lieferumfang sind Gummi-Schwingungsdämpfer und Dübel für Beton und Vollziegel; für Porenbeton empfehlen wir Verbundanker.</p>',
      metaTitle: 'Wandkonsole für Klimaanlagen-Außengerät 450 mm',
      metaDescription:
        'Verzinkte Konsole 450 mm, Tragkraft 100 kg, Schwingungsdämpfer. Für Außengeräte von Daikin, Mitsubishi und weitere bis 7 kW.',
      uspBullets: [
        'Tragkraft 100 kg',
        'Verzinkter Stahl 2 mm',
        'Schwingungsdämpfer im Lieferumfang',
      ],
    },
  }),
  attributes: [
    { groupKey: 'general', attrKey: 'load_capacity', unit: 'kg', value: 100 },
    { groupKey: 'general', attrKey: 'arm_length', unit: 'mm', value: 450 },
    {
      groupKey: 'general',
      attrKey: 'material',
      value: {
        sk: 'Pozinkovaná oceľ 2 mm',
        en: 'Galvanised steel 2 mm',
        uk: 'Оцинкована сталь 2 мм',
        de: 'Verzinkter Stahl 2 mm',
      },
    },
    { groupKey: 'dimensions', attrKey: 'weight', unit: 'kg', value: '3.60' },
  ],
  variants: [
    {
      sku: 'ACC-BRK-450',
      priceCents: 3990,
      costCents: 2100,
      vatRateBp: 2300,
      isDefault: true,
      inventory: { quantityOnHand: 46, reorderPoint: 10, leadTimeDays: 2 },
    },
  ],
  documents: [],
  media: {
    main: {
      alt: {
        sk: 'Nástenná konzola 450 mm',
        en: 'Wall bracket 450 mm',
        de: 'Wandkonsole 450 mm',
        uk: 'Настінний кронштейн 450 мм',
      },
    },
  },
};

const kit: SeedProduct = {
  sku: 'ACC-KIT-3M',
  type: 'PHYSICAL',
  categorySlug: 'prislusenstvo',
  fulfillmentKind: 'PARCEL',
  stockPolicy: 'TRACKED',
  warrantyMonths: 24,
  requiresCertifiedInstall: false,
  weightGrams: 4200,
  dimensionsMm: { length: 600, width: 400, height: 150 },
  translations: withUk('ACC-KIT-3M', {
    sk: {
      name: 'Montážna sada 3 m — Cu potrubie 1/4" + 3/8", kábel, odvod kondenzátu',
      slug: 'montazna-sada-3-m-cu-potrubie-1-4-3-8',
      shortDescription:
        'Kompletný materiál na štandardnú montáž do 3 m: izolované medené potrubie, prepojovací kábel, kondenzačná hadica a lišta.',
      descriptionHtml:
        '<p>Sada obsahuje 3 m izolovaného medeného potrubia 1/4" a 3/8" (vhodné pre jednotky 2,5–3,5 kW), 4 m kábla CYKY 5×1,5 mm², 3 m kondenzačnej hadice, PVC lištu 65×50 mm a upevňovací materiál. Zodpovedá položke „Materiál“ v kalkulačke ceny s montážou.</p>',
      metaTitle: 'Montážna sada 3 m pre klimatizáciu — potrubie, kábel, odvod',
      metaDescription:
        'Kompletná montážna sada do 3 m: izolované Cu potrubie 1/4"+3/8", kábel 5×1,5, kondenzačná hadica, lišta. Pre jednotky 2,5–3,5 kW.',
      uspBullets: [
        'Pre jednotky 2,5–3,5 kW',
        'Izolované Cu potrubie 1/4" + 3/8"',
        'Vrátane lišty a upevnenia',
      ],
    },
    en: {
      name: 'Installation kit 3 m — Cu piping 1/4" + 3/8", cable, condensate drain',
      slug: 'installation-kit-3-m-cu-piping-1-4-3-8',
      shortDescription:
        'Complete material for a standard installation up to 3 m: insulated copper piping, interconnecting cable, condensate hose and trunking.',
      descriptionHtml:
        '<p>The kit contains 3 m of insulated 1/4" and 3/8" copper piping (for 2.5–3.5 kW units), 4 m of 5×1.5 mm² cable, 3 m of condensate hose, 65×50 mm PVC trunking and fixings. Corresponds to the “Materials” line in the price-with-installation calculator.</p>',
      metaTitle: 'Installation kit 3 m for air conditioner — piping, cable, drain',
      metaDescription:
        'Complete 3 m installation kit: insulated Cu piping 1/4"+3/8", 5×1.5 cable, condensate hose, trunking. For 2.5–3.5 kW units.',
      uspBullets: [
        'For 2.5–3.5 kW units',
        'Insulated Cu piping 1/4" + 3/8"',
        'Trunking and fixings included',
      ],
    },
    de: {
      name: 'Montageset 3 m — Cu-Leitung 1/4" + 3/8", Kabel, Kondensatablauf',
      slug: 'montageset-3-m-cu-leitung-1-4-3-8',
      shortDescription:
        'Komplettes Material für eine Standardmontage bis 3 m: isolierte Kupferleitung, Verbindungskabel, Kondensatschlauch und Kanal.',
      descriptionHtml:
        '<p>Das Set enthält 3 m isolierte Kupferleitung 1/4" und 3/8" (für Geräte mit 2,5–3,5 kW), 4 m Kabel 5×1,5 mm², 3 m Kondensatschlauch, PVC-Kanal 65×50 mm und Befestigungsmaterial. Entspricht der Position „Material“ im Rechner Preis mit Montage.</p>',
      metaTitle: 'Montageset 3 m für Klimaanlage — Leitung, Kabel, Ablauf',
      metaDescription:
        'Komplettes Montageset bis 3 m: isolierte Cu-Leitung 1/4"+3/8", Kabel 5×1,5, Kondensatschlauch, Kanal. Für Geräte mit 2,5–3,5 kW.',
      uspBullets: [
        'Für Geräte mit 2,5–3,5 kW',
        'Isolierte Cu-Leitung 1/4" + 3/8"',
        'Inklusive Kanal und Befestigung',
      ],
    },
  }),
  attributes: [
    { groupKey: 'general', attrKey: 'pipe_length', unit: 'm', value: 3 },
    { groupKey: 'general', attrKey: 'pipe_diameters', value: '1/4" + 3/8"' },
    { groupKey: 'general', attrKey: 'cable', value: '5×1,5 mm², 4 m' },
    { groupKey: 'general', attrKey: 'trunking', unit: 'mm', value: '65 × 50' },
  ],
  variants: [
    {
      sku: 'ACC-KIT-3M',
      priceCents: 7900,
      costCents: 4400,
      vatRateBp: 2300,
      isDefault: true,
      inventory: { quantityOnHand: 30, reorderPoint: 8, leadTimeDays: 2 },
    },
  ],
  documents: [],
  media: {
    main: {
      alt: {
        sk: 'Montážna sada 3 m',
        en: 'Installation kit 3 m',
        de: 'Montageset 3 m',
        uk: 'Монтажний комплект 3 м',
      },
    },
  },
};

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

export const otherProducts: SeedProduct[] = [lnDiamond, heatPump, bracket, kit, installService];
