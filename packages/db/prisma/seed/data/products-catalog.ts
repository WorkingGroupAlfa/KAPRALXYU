import type { ProductRelationKind } from '@prisma/client';
import type { L10n, SeedAttribute, SeedProduct } from '../types.js';
import {
  ACCESSORY_TYPES,
  FEATURES,
  FINISHES,
  NOTES,
  SERIES,
  SYSTEMS,
  UNIT_TYPES,
  VAT_RATE,
} from './catalog-source.js';

/**
 * Daikin & Samsung products from the supplier catalogue «Katalóg produktov 2026» (Comklima).
 * One product per catalogue row: a complete set (indoor + outdoor) for single-split, the indoor
 * or outdoor unit alone for multi-split, the unit itself for ventilation. Accessories listed under
 * a series become their own products (deduplicated by model code) linked as ACCESSORY relations.
 *
 * Price shown in the shop = catalogue list price («Cenníková cena») + 23 % VAT. The catalogue's
 * campaign prices (HCE / Akciová) were valid 1. 5. – 31. 8. 2026 and are not applied; set
 * USE_PROMO_PRICES to true to sell at the campaign price with the list price struck through.
 * Clearance rows (VÝPREDAJ) are intentionally not imported.
 */
const USE_PROMO_PRICES = false;

/** Popular 3.5 kW picks sorted first in listings. */
const FEATURED = new Set([
  'DAI-FTXM35A-RXM35A9',
  'DAI-FTXP35N9-RXP35N9',
  'DAI-FTXF35F-RXF35F',
  'DAI-FTXA35CW-RXA35A',
  'SAM-AR70F12C1AWNEU-AR70F12C1AWXEU',
  'SAM-AR12TXHQASINEU-AR12TXHQASIXEU',
]);

type Lang = 'sk' | 'en' | 'uk';
/** catalog-source labels are [en, ua, sk] arrays. */
type Label = [string, string, string];
type Text3 = L10n & Record<Lang, string>;
const pick = (label: Label | undefined): Text3 => {
  if (!label) throw new Error('catalog import: missing label');
  return { en: label[0], uk: label[1], sk: label[2], de: label[0] };
};

interface Unit {
  model: string;
  outdoor: string | null;
  cool: number | null;
  heat: number | null;
  seer: number | null;
  noise: number | null;
  dims: string | null;
  list: number;
  promo: number | null;
  promoGross?: number;
  finish: string | null;
  airflow?: number;
  efficiency?: number;
  power?: number;
  diameter?: number;
  compatible?: string;
}
interface Accessory {
  model: string;
  type: string;
  list: number;
  promo: number | null;
}
interface Series {
  id: string;
  brand: 'Daikin' | 'Samsung';
  name: string;
  system: 'mono' | 'multiOutdoor' | 'multiIndoor' | 'ventilation';
  type: string;
  badge?: 'new' | 'special';
  award?: string;
  features?: string[];
  note?: string;
  units: Unit[];
  accessories?: Accessory[];
  image?: string;
  finishImages?: Record<string, string>;
}

// Ventilation (VAM units, duct heaters) is in the supplier catalogue but not offered in the shop.
const series = (SERIES as unknown as Series[]).filter((s) => s.system !== 'ventilation');
const features = FEATURES as unknown as Record<string, Label>;
const finishes = FINISHES as unknown as Record<string, Label>;
const unitTypes = UNIT_TYPES as unknown as Record<string, Label>;
const systems = SYSTEMS as unknown as Record<string, Label>;
const accessoryTypes = ACCESSORY_TYPES as unknown as Record<string, Label>;
const notes = NOTES as unknown as Record<string, Label>;

/** Pixel size of the photos in apps/web/public/catalog (cut out of the supplier PDF). */
const IMAGE_SIZES: Record<string, [number, number, number]> = {
  'daikin-comfora': [217, 110, 3704],
  'daikin-ctxf': [201, 136, 4340],
  'daikin-emura-black': [196, 118, 3342],
  'daikin-emura-silver': [200, 120, 4028],
  'daikin-emura-white': [197, 120, 3036],
  'daikin-fcag': [195, 121, 5214],
  'daikin-fdxm': [198, 81, 3854],
  'daikin-ffa-multi': [156, 132, 7522],
  'daikin-ffa': [146, 123, 6498],
  'daikin-gsieka': [112, 150, 8210],
  'daikin-mxf-outdoor': [188, 143, 9126],
  'daikin-mxm-outdoor': [185, 148, 8192],
  'daikin-perfera-floor': [162, 130, 3614],
  'daikin-perfera-wall': [202, 86, 2400],
  'daikin-sensira': [190, 107, 3746],
  'daikin-stylish-black': [231, 105, 3510],
  'daikin-stylish-blue-fabric': [151, 76, 3184],
  'daikin-stylish-dark-leather': [157, 78, 2324],
  'daikin-stylish-dark-wood': [153, 76, 3148],
  'daikin-stylish-grey-fabric': [150, 76, 2792],
  'daikin-stylish-light-wood': [152, 75, 2530],
  'daikin-stylish-silver': [225, 109, 3580],
  'daikin-stylish-white': [213, 103, 2798],
  'daikin-ururu-sarara': [226, 99, 4136],
  'daikin-vam': [212, 93, 4502],
  'samsung-ar30': [245, 91, 3278],
  'samsung-ar35': [269, 81, 2148],
  'samsung-avant-s2-black': [228, 80, 1656],
  'samsung-avant-s2-white': [222, 75, 1480],
  'samsung-comfort-s2-eco': [280, 96, 1804],
  'samsung-comfort-s2': [225, 77, 1336],
  'samsung-elite-s2': [224, 76, 1284],
  'samsung-mini-1way': [202, 119, 4694],
  'samsung-mini-4way-multi': [136, 136, 6648],
  'samsung-mini-4way': [115, 115, 4634],
  'samsung-nasa-outdoor': [206, 136, 9554],
  'samsung-premiere-black': [215, 74, 886],
  'samsung-premiere-white': [215, 73, 874],
};

/** `/products/x.webp` (landing path) → public `/catalog/x.webp` media for the seed. */
function imageOf(path: string | undefined): SeedProduct['media']['main']['image'] {
  if (!path) return undefined;
  const name = path.replace(/^.*\//, '').replace(/\.webp$/, '');
  const size = IMAGE_SIZES[name];
  if (!size) throw new Error(`catalog image ${name} has no size entry`);
  return { src: `/catalog/${name}.webp`, mimeType: 'image/webp', width: size[0], height: size[1], sizeBytes: size[2] };
}

const cents = (eur: number) => Math.round(eur * 100);
const grossCents = (net: number) => Math.round(net * (1 + VAT_RATE) * 100);

function slugify(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\+/g, '-plus')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const kw = (n: number, lang: Lang) => {
  const s = n.toFixed(n * 10 === Math.round(n * 10) ? 1 : 2);
  return lang === 'en' ? `${s} kW` : `${s.replace('.', ',')} ${lang === 'uk' ? 'кВт' : 'kW'}`;
};
const fmt = (n: number, digits: number) => n.toFixed(digits);
const skuPart = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]+/g, '-').replace(/-+$/, '');
const brandSlug = (b: Series['brand']) => (b === 'Daikin' ? 'daikin' : 'samsung');
const brandPrefix = (b: Series['brand']) => (b === 'Daikin' ? 'DAI' : 'SAM');

const TEXT = {
  set: { sk: 'súprava vnútornej a vonkajšej jednotky', en: 'indoor + outdoor unit set', uk: 'комплект внутрішнього та зовнішнього блоку' },
  indoorOnly: { sk: 'vnútorná jednotka pre multisplit', en: 'multi-split indoor unit', uk: 'внутрішній блок для мульти-спліт' },
  outdoorOnly: { sk: 'vonkajšia multisplit jednotka', en: 'multi-split outdoor unit', uk: 'зовнішній мульти-спліт блок' },
  slugIndoor: { sk: 'vnutorna-jednotka', en: 'indoor-unit', uk: 'vnutrishnii-blok' },
  slugOutdoor: { sk: 'vonkajsia-jednotka', en: 'outdoor-unit', uk: 'zovnishnii-blok' },
  accessory: { sk: 'príslušenstvo', en: 'accessory', uk: 'аксесуар' },
  compatibleWith: { sk: 'Príslušenstvo pre rady', en: 'Accessory for the ranges', uk: 'Аксесуар для серій' },
  priceNote: {
    sk: 'Cena je uvedená za zariadenie podľa cenníka výrobcu 2026. Štandardnú montáž nástennej klimatizácie pridáte v košíku; kazetové, kanálové a multisplit systémy naceníme podľa obhliadky.',
    en: 'The price is for the equipment, per the 2026 manufacturer price list. Standard installation of a wall-mounted unit can be added in the cart; cassette, ducted and multi-split systems are quoted after a site survey.',
    uk: 'Ціна вказана за обладнання згідно з прайсом виробника 2026. Стандартний монтаж настінного кондиціонера можна додати в кошику; касетні, канальні та мульти-спліт системи розраховуємо після огляду об’єкта.',
  },
  outdoorPairing: {
    sk: 'Kombinujte s vnútornými multisplit jednotkami rovnakej značky — počet a výkon pripojených jednotiek overíme pri návrhu.',
    en: 'Combine with multi-split indoor units of the same brand — we check the number and capacity of connected units in the design.',
    uk: 'Поєднуйте з внутрішніми мульти-спліт блоками того ж бренду — кількість і потужність підключених блоків перевіримо під час проєктування.',
  },
  shortMono: {
    sk: (s: string, c: string, a: string) => `Kompletná split klimatizácia ${s}: chladenie ${c}, vykurovanie ${a}.`,
    en: (s: string, c: string, a: string) => `Complete split air conditioner ${s}: cooling ${c}, heating ${a}.`,
    uk: (s: string, c: string, a: string) => `Повна спліт-система ${s}: охолодження ${c}, обігрів ${a}.`,
  },
  shortIndoor: {
    sk: (s: string, c: string) => `Vnútorná jednotka ${s} s chladiacim výkonom ${c} pre multisplit systémy.`,
    en: (s: string, c: string) => `${s} indoor unit with ${c} cooling capacity for multi-split systems.`,
    uk: (s: string, c: string) => `Внутрішній блок ${s} холодопродуктивністю ${c} для мульти-спліт систем.`,
  },
  shortOutdoor: {
    sk: (s: string, c: string) => `Vonkajšia multisplit jednotka ${s}, chladiaci výkon ${c}.`,
    en: (s: string, c: string) => `${s} multi-split outdoor unit, ${c} cooling capacity.`,
    uk: (s: string, c: string) => `Зовнішній мульти-спліт блок ${s}, холодопродуктивність ${c}.`,
  },
} as const;

const LANGS: Lang[] = ['sk', 'en', 'uk'];
const featureList = (s: Series): Text3[] => (s.features ?? []).map((k) => {
  const f = features[k];
  if (!f) throw new Error(`unknown feature ${k} in ${s.id}`);
  return pick(f);
});

function describe(s: Series, lang: Lang, lead: string, extra: string[] = []): string {
  const items = featureList(s).map((f) => `<li>${f[lang]}</li>`).join('');
  const parts = [`<p>${lead}</p>`];
  if (items) parts.push(`<ul>${items}</ul>`);
  if (s.award) parts.push(`<p>${s.award}</p>`);
  if (s.note && notes[s.note]) parts.push(`<p>${pick(notes[s.note])[lang]}</p>`);
  for (const e of extra) parts.push(`<p>${e}</p>`);
  parts.push(`<p>${TEXT.priceNote[lang]}</p>`);
  return parts.join('');
}

function priceOf(row: { list: number; promo: number | null; promoGross?: number }) {
  const listGross = grossCents(row.list);
  if (USE_PROMO_PRICES && row.promo != null) {
    const promoGross = row.promoGross != null ? cents(row.promoGross) : grossCents(row.promo);
    return { priceCents: promoGross, compareAtPriceCents: listGross };
  }
  return { priceCents: listGross, compareAtPriceCents: undefined };
}

const categoryOf = (s: Series): string => {
  if (s.system === 'ventilation') return 'vetranie-rekuperacia';
  if (s.system !== 'mono') return 'multisplit-klimatizacie';
  return (
    {
      wall: 'nastenne-klimatizacie',
      floor: 'parapetne-klimatizacie',
      duct: 'kanalove-klimatizacie',
      cassette4: 'kazetove-klimatizacie',
      cassette1: 'kazetove-klimatizacie',
      cassetteRound: 'kazetove-klimatizacie',
    } as Record<string, string>
  )[s.type] ?? 'klimatizacie';
};

/** Indoor units of the same model appear in several series; this keeps SKUs unique. */
const skuSuffix = (s: Series) =>
  s.system === 'multiIndoor' ? '-MULTI' : s.id.endsWith('-eco') ? '-ECO' : '';

function dimsAttr(key: 'indoor_dimensions' | 'outdoor_dimensions', dims: string | null): SeedAttribute[] {
  return dims ? [{ groupKey: 'dimensions', attrKey: key, unit: 'mm', value: dims.split('/').join(' × ') }] : [];
}

function unitProduct(s: Series, u: Unit, accessorySkus: string[]): SeedProduct {
  const pfx = brandPrefix(s.brand);
  const sku = `${pfx}-${skuPart(u.model)}${u.outdoor ? `-${skuPart(u.outdoor)}` : ''}${skuSuffix(s)}`;
  const finish = u.finish ? pick(finishes[u.finish] as Label) : null;
  const typeLabel = pick(unitTypes[s.type] as Label);
  const systemLabel = pick(systems[s.system] as Label);
  const isAc = s.system !== 'ventilation';
  const isHeater = s.type === 'heater';
  const image = imageOf((u.finish && s.finishImages?.[u.finish]) || s.image);
  const hasWifi = (s.features ?? []).some((f) => ['wifiIncluded', 'wifiBuiltIn', 'smartThings'].includes(f));

  const translations = {} as SeedProduct['translations'];
  for (const lang of LANGS) {
    const fin = finish ? ` ${finish[lang].toLowerCase()}` : '';
    const series = `${s.brand} ${s.name}`;
    let name: string;
    let short: string;
    let slugTail = '';
    let extra: string[] = [];
    if (s.system === 'mono') {
      name = `${series}${fin} ${u.model}${u.outdoor ? ` + ${u.outdoor}` : ''}, ${kw(u.cool!, lang)}`;
      short = TEXT.shortMono[lang](series, kw(u.cool!, lang), u.heat ? kw(u.heat, lang) : '—');
    } else if (s.system === 'multiIndoor') {
      name = `${series}${fin} ${u.model}, ${kw(u.cool!, lang)} — ${TEXT.indoorOnly[lang]}`;
      short = TEXT.shortIndoor[lang](series, kw(u.cool!, lang));
      slugTail = TEXT.slugIndoor[lang];
    } else if (s.system === 'multiOutdoor') {
      name = `${s.brand} ${u.model}, ${kw(u.cool!, lang)} — ${TEXT.outdoorOnly[lang]}`;
      short = TEXT.shortOutdoor[lang](`${s.brand} ${s.name}`, kw(u.cool!, lang));
      slugTail = TEXT.slugOutdoor[lang];
      extra = [TEXT.outdoorPairing[lang]];
    } else if (isHeater) {
      name = `${s.brand} ${u.model} — ${typeLabel[lang].toLowerCase()} ${kw(u.power!, lang)}`;
      short = `${typeLabel[lang]} ${kw(u.power!, lang)}, Ø ${u.diameter} mm — ${u.compatible}.`;
    } else {
      name = `${s.brand} ${u.model} — ${typeLabel[lang].toLowerCase()} ${u.airflow} m³/h`;
      short = `${typeLabel[lang]} ${u.airflow} m³/h, ${u.efficiency} %, ${u.noise} dB(A).`;
    }
    const usp = featureList(s).slice(0, 4).map((f) => f[lang]);
    translations[lang] = {
      name,
      slug: slugify([s.brand, s.name, u.model, u.outdoor ?? '', skuSuffix(s) === '-ECO' ? 'eco' : '', slugTail].filter(Boolean).join(' ')),
      shortDescription: short,
      descriptionHtml: describe(s, lang, short, extra),
      metaTitle: name,
      metaDescription: `${short} ${usp.slice(0, 2).join(', ')}`.slice(0, 300),
      uspBullets: usp,
    };
  }
  translations.de = { ...translations.en };

  const attributes: SeedAttribute[] = [];
  if (s.system === 'mono') {
    attributes.push({ groupKey: 'general', attrKey: 'indoor_model', value: u.model });
    if (u.outdoor) attributes.push({ groupKey: 'general', attrKey: 'outdoor_model', value: u.outdoor });
  } else if (s.system === 'multiIndoor') {
    attributes.push({ groupKey: 'general', attrKey: 'indoor_model', value: u.model });
  } else if (s.system === 'multiOutdoor') {
    attributes.push({ groupKey: 'general', attrKey: 'outdoor_model', value: u.model });
  } else {
    attributes.push({ groupKey: 'general', attrKey: 'model', value: u.model });
  }
  attributes.push({ groupKey: 'general', attrKey: 'series', value: s.name });
  attributes.push({ groupKey: 'general', attrKey: 'type', value: typeLabel });
  if (isAc) attributes.push({ groupKey: 'general', attrKey: 'system', value: systemLabel });
  if (finish) attributes.push({ groupKey: 'general', attrKey: 'finish', value: finish });
  if (u.cool != null) attributes.push({ groupKey: 'power', attrKey: 'cooling_capacity', unit: 'kW', value: fmt(u.cool, 2) });
  if (u.heat != null) attributes.push({ groupKey: 'power', attrKey: 'heating_capacity', unit: 'kW', value: fmt(u.heat, 2) });
  if (u.power != null) attributes.push({ groupKey: 'power', attrKey: 'heater_power', unit: 'kW', value: fmt(u.power, 1) });
  if (u.airflow != null) attributes.push({ groupKey: 'power', attrKey: 'airflow', unit: 'm³/h', value: u.airflow });
  if (u.efficiency != null)
    attributes.push({ groupKey: 'efficiency', attrKey: 'heat_recovery_efficiency', unit: '%', value: u.efficiency });
  if (u.seer != null) attributes.push({ groupKey: 'efficiency', attrKey: 'seer', value: fmt(u.seer, 2) });
  if (u.noise != null)
    attributes.push({ groupKey: 'noise', attrKey: isAc ? 'noise_indoor_min' : 'noise_level', unit: 'dB(A)', value: u.noise });
  if (isAc) attributes.push({ groupKey: 'refrigerant', attrKey: 'refrigerant_type', value: 'R32' });
  if (u.diameter != null) attributes.push({ groupKey: 'dimensions', attrKey: 'duct_diameter', unit: 'mm', value: u.diameter });
  if (u.compatible) attributes.push({ groupKey: 'general', attrKey: 'compatible_with', value: u.compatible });
  attributes.push(...dimsAttr(s.system === 'multiOutdoor' ? 'outdoor_dimensions' : 'indoor_dimensions', u.dims));
  if (isAc) {
    const wifi: L10n = hasWifi
      ? { sk: 'Áno', en: 'Yes', de: 'Yes', uk: 'Так' }
      : { sk: 'Voliteľný modul', en: 'Optional module', de: 'Optional module', uk: 'Опційний модуль' };
    attributes.push({ groupKey: 'features', attrKey: 'wifi', value: wifi });
    attributes.push({ groupKey: 'features', attrKey: 'inverter', value: { sk: 'Áno', en: 'Yes', de: 'Yes', uk: 'Так' } });
  }
  if (s.award) attributes.push({ groupKey: 'features', attrKey: 'award', value: s.award });

  const relations: Array<{ sku: string; kind: ProductRelationKind }> = [];
  if (s.system === 'mono' && s.type === 'wall') relations.push({ sku: 'SRV-INST-SPLIT-3M', kind: 'REQUIRED_SERVICE' });
  for (const a of accessorySkus) relations.push({ sku: a, kind: 'ACCESSORY' });

  const isSet = s.system === 'mono' && !!u.outdoor;
  return {
    sku,
    type: 'PHYSICAL',
    brandSlug: brandSlug(s.brand),
    categorySlug: categoryOf(s),
    fulfillmentKind: isSet || s.system === 'multiOutdoor' || (s.system === 'ventilation' && !isHeater) ? 'PALLET' : 'PARCEL',
    stockPolicy: 'BACKORDER',
    warrantyMonths: s.brand === 'Daikin' ? 60 : 36,
    requiresCertifiedInstall: !isHeater,
    isFeatured: FEATURED.has(sku),
    energy:
      u.seer != null ? { scaleTop: 'APPP', scaleBottom: 'D', seer: u.seer } : undefined,
    capacity: u.cool != null || u.heat != null ? { coolingKw: u.cool ?? undefined, heatingKw: u.heat ?? undefined } : undefined,
    noise: u.noise != null && isAc ? { indoorDb: u.noise } : undefined,
    isInverter: isAc ? true : undefined,
    hasWifi: isAc ? hasWifi : undefined,
    translations,
    attributes,
    variants: [
      {
        sku,
        ...priceOf(u),
        costCents: u.promo != null ? cents(u.promo) : undefined,
        vatRateBp: 2300,
        isDefault: true,
        inventory: { quantityOnHand: 0, reorderPoint: 0, leadTimeDays: 7 },
      },
    ],
    relations,
    documents: [],
    media: {
      main: {
        alt: {
          sk: translations.sk.name,
          en: translations.en.name,
          de: translations.en.name,
          uk: translations.uk.name,
        },
        image,
      },
    },
  };
}

function accessoryProducts(): { products: SeedProduct[]; skuByKey: Map<string, string> } {
  const byModel = new Map<string, { s: Series; a: Accessory; series: Set<string> }>();
  for (const s of series)
    for (const a of s.accessories ?? []) {
      const key = `${s.brand}|${a.model.trim()}`;
      const hit = byModel.get(key);
      if (hit) {
        hit.series.add(s.name);
        if (hit.a.list !== a.list) throw new Error(`accessory ${a.model}: list price differs between series`);
      } else byModel.set(key, { s, a: { ...a, model: a.model.trim() }, series: new Set([s.name]) });
    }

  const skuByKey = new Map<string, string>();
  const products: SeedProduct[] = [];
  for (const [key, { s, a, series: names }] of byModel) {
    const sku = `${brandPrefix(s.brand)}-ACC-${skuPart(a.model)}`;
    skuByKey.set(key, sku);
    const typeLabel = pick(accessoryTypes[a.type] as Label);
    const forRanges = [...names].join(', ');
    const translations = {} as SeedProduct['translations'];
    for (const lang of LANGS) {
      const name = `${s.brand} ${a.model} — ${typeLabel[lang].toLowerCase()}`;
      const short = `${typeLabel[lang]} ${s.brand} ${a.model}. ${TEXT.compatibleWith[lang]}: ${forRanges}.`;
      translations[lang] = {
        name,
        slug: slugify(`${s.brand} ${a.model} ${typeLabel.en}`),
        shortDescription: short,
        descriptionHtml: `<p>${short}</p><p>${TEXT.priceNote[lang]}</p>`,
        metaTitle: name,
        metaDescription: short,
        uspBullets: [],
      };
    }
    translations.de = { ...translations.en };
    products.push({
      sku,
      type: 'PHYSICAL',
      brandSlug: brandSlug(s.brand),
      categorySlug: 'prislusenstvo',
      fulfillmentKind: 'PARCEL',
      stockPolicy: 'BACKORDER',
      warrantyMonths: 24,
      requiresCertifiedInstall: false,
      translations,
      attributes: [
        { groupKey: 'general', attrKey: 'model', value: a.model },
        { groupKey: 'general', attrKey: 'type', value: typeLabel },
        { groupKey: 'general', attrKey: 'compatible_with', value: forRanges },
      ],
      variants: [
        {
          sku,
          ...priceOf(a),
          costCents: a.promo != null ? cents(a.promo) : undefined,
          vatRateBp: 2300,
          isDefault: true,
          inventory: { quantityOnHand: 0, reorderPoint: 0, leadTimeDays: 7 },
        },
      ],
      documents: [],
      media: {
        main: {
          alt: { sk: translations.sk.name, en: translations.en.name, de: translations.en.name, uk: translations.uk.name },
        },
      },
    });
  }
  return { products, skuByKey };
}

function build(): SeedProduct[] {
  const { products: accessories, skuByKey } = accessoryProducts();
  const units = series.flatMap((s) => {
    const accSkus = (s.accessories ?? []).map((a) => skuByKey.get(`${s.brand}|${a.model.trim()}`)!);
    return s.units.map((u) => unitProduct(s, u, accSkus));
  });
  const all = [...units, ...accessories];
  // Guard against silent collisions: SKUs and per-locale slugs must be unique.
  const seen = new Set<string>();
  for (const p of all) {
    for (const key of [`sku:${p.sku}`, ...LANGS.map((l) => `${l}:${p.translations[l].slug}`)]) {
      if (seen.has(key)) throw new Error(`catalog import: duplicate ${key}`);
      seen.add(key);
    }
  }
  for (const sku of FEATURED) if (!all.some((p) => p.sku === sku)) throw new Error(`featured ${sku} missing`);
  return all;
}

export const catalogProducts: SeedProduct[] = build();
