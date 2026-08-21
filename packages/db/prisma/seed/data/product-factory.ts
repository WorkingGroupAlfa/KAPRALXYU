import type { EnergyClass, ProductRelationKind } from '@prisma/client';
import type { L10n, SeedAttribute, SeedProduct } from '../types.js';
import { withUk } from './products-uk.js';

/**
 * Builds a wall-mounted split air-conditioner product from a compact spec.
 * Numeric attributes are derived from the spec so the parameter table and the filterable
 * columns on Product never disagree. Descriptive copy is written per product, per locale.
 *
 * NOTE: technical values are demo data based on public datasheets from memory —
 * verify against the manufacturer's current datasheet before publishing (see ASSETS-NEEDED.md).
 */

const YES: L10n = { sk: 'Áno', en: 'Yes', de: 'Ja', uk: 'Так' };

export interface SplitAcSpec {
  sku: string;
  brandSlug: 'daikin' | 'mitsubishi-electric';
  indoorModel: string;
  outdoorModel: string;
  coolingKw: number;
  coolingRangeKw: [number, number];
  heatingKw: number;
  heatingRangeKw: [number, number];
  areaM2: [number, number];
  classCooling: EnergyClass;
  classHeating: EnergyClass;
  seer: number;
  scop: number;
  annualCoolingKwh: number;
  annualHeatingKwh: number;
  noiseIndoorDb: [number, number]; // min, max sound pressure
  noiseOutdoorDb: number;
  refrigerantChargeKg: number;
  operatingTemp: [number, number];
  maxPipeLengthM: number;
  maxHeightDiffM: number;
  indoorMm: [number, number, number]; // H × W × D
  indoorKg: number;
  outdoorMm: [number, number, number];
  outdoorKg: number;
  hasWifi: boolean;
  wifiNote?: L10n;
  filterNote?: L10n;
  priceCents: number;
  compareAtPriceCents?: number;
  costCents: number;
  barcode?: string;
  stock: { onHand: number; reorderPoint: number; leadTimeDays: number };
  isFeatured?: boolean;
  /** SK/EN/DE are written per product; UK is merged from products-uk.ts by SKU. */
  translations: Omit<SeedProduct['translations'], 'uk'>;
  relations?: Array<{ sku: string; kind: ProductRelationKind }>;
  extraAttributes?: SeedAttribute[];
}

function num(n: number, digits = 1): string {
  return n.toFixed(digits);
}

export function splitAc(spec: SplitAcSpec): SeedProduct {
  const attributes: SeedAttribute[] = [
    { groupKey: 'general', attrKey: 'indoor_model', value: spec.indoorModel },
    { groupKey: 'general', attrKey: 'outdoor_model', value: spec.outdoorModel },
    {
      groupKey: 'general',
      attrKey: 'type',
      value: {
        sk: 'Nástenná split, invertor',
        en: 'Wall-mounted split, inverter',
        uk: 'Настінна спліт-система, інвертор',
        de: 'Wand-Split, Inverter',
      },
    },
    { groupKey: 'power', attrKey: 'cooling_capacity', unit: 'kW', value: num(spec.coolingKw, 2) },
    {
      groupKey: 'power',
      attrKey: 'cooling_range',
      unit: 'kW',
      value: `${num(spec.coolingRangeKw[0])} – ${num(spec.coolingRangeKw[1])}`,
    },
    { groupKey: 'power', attrKey: 'heating_capacity', unit: 'kW', value: num(spec.heatingKw, 2) },
    {
      groupKey: 'power',
      attrKey: 'heating_range',
      unit: 'kW',
      value: `${num(spec.heatingRangeKw[0])} – ${num(spec.heatingRangeKw[1])}`,
    },
    {
      groupKey: 'power',
      attrKey: 'recommended_area',
      unit: 'm²',
      value: `${spec.areaM2[0]} – ${spec.areaM2[1]}`,
    },
    { groupKey: 'efficiency', attrKey: 'energy_class_cooling', value: labelOf(spec.classCooling) },
    { groupKey: 'efficiency', attrKey: 'energy_class_heating', value: labelOf(spec.classHeating) },
    { groupKey: 'efficiency', attrKey: 'seer', value: num(spec.seer, 2) },
    { groupKey: 'efficiency', attrKey: 'scop', value: num(spec.scop, 2) },
    {
      groupKey: 'efficiency',
      attrKey: 'annual_consumption_cooling',
      unit: 'kWh/a',
      value: spec.annualCoolingKwh,
    },
    {
      groupKey: 'efficiency',
      attrKey: 'annual_consumption_heating',
      unit: 'kWh/a',
      value: spec.annualHeatingKwh,
    },
    { groupKey: 'noise', attrKey: 'noise_indoor_min', unit: 'dB(A)', value: spec.noiseIndoorDb[0] },
    { groupKey: 'noise', attrKey: 'noise_indoor_max', unit: 'dB(A)', value: spec.noiseIndoorDb[1] },
    { groupKey: 'noise', attrKey: 'noise_outdoor', unit: 'dB(A)', value: spec.noiseOutdoorDb },
    { groupKey: 'refrigerant', attrKey: 'refrigerant_type', value: 'R32' },
    { groupKey: 'refrigerant', attrKey: 'refrigerant_gwp', value: 675 },
    {
      groupKey: 'refrigerant',
      attrKey: 'refrigerant_charge',
      unit: 'kg',
      value: num(spec.refrigerantChargeKg, 2),
    },
    {
      groupKey: 'refrigerant',
      attrKey: 'co2_equivalent',
      unit: 't',
      value: num((spec.refrigerantChargeKg * 675) / 1000, 2),
    },
    {
      groupKey: 'refrigerant',
      attrKey: 'operating_range',
      unit: '°C',
      value: `${spec.operatingTemp[0]} … +${spec.operatingTemp[1]}`,
    },
    { groupKey: 'refrigerant', attrKey: 'max_pipe_length', unit: 'm', value: spec.maxPipeLengthM },
    { groupKey: 'refrigerant', attrKey: 'max_height_diff', unit: 'm', value: spec.maxHeightDiffM },
    {
      groupKey: 'dimensions',
      attrKey: 'indoor_dimensions',
      unit: 'mm',
      value: spec.indoorMm.join(' × '),
    },
    { groupKey: 'dimensions', attrKey: 'indoor_weight', unit: 'kg', value: spec.indoorKg },
    {
      groupKey: 'dimensions',
      attrKey: 'outdoor_dimensions',
      unit: 'mm',
      value: spec.outdoorMm.join(' × '),
    },
    { groupKey: 'dimensions', attrKey: 'outdoor_weight', unit: 'kg', value: spec.outdoorKg },
    { groupKey: 'features', attrKey: 'inverter', value: YES },
    {
      groupKey: 'features',
      attrKey: 'wifi',
      value: spec.hasWifi
        ? (spec.wifiNote ?? YES)
        : {
            sk: 'Voliteľný modul',
            en: 'Optional module',
            de: 'Optionales Modul',
            uk: 'Опційний модуль',
          },
    },
    { groupKey: 'features', attrKey: 'dehumidify', value: YES },
    { groupKey: 'features', attrKey: 'timer', value: YES },
    { groupKey: 'features', attrKey: 'auto_restart', value: YES },
    ...(spec.filterNote
      ? [{ groupKey: 'features', attrKey: 'filter', value: spec.filterNote } as SeedAttribute]
      : []),
    ...(spec.extraAttributes ?? []),
  ];

  return {
    sku: spec.sku,
    type: 'PHYSICAL',
    brandSlug: spec.brandSlug,
    categorySlug: 'nastenne-klimatizacie',
    fulfillmentKind: 'PALLET',
    stockPolicy: 'TRACKED',
    warrantyMonths: 60,
    requiresCertifiedInstall: true,
    isFeatured: spec.isFeatured ?? false,
    weightGrams: Math.round((spec.indoorKg + spec.outdoorKg) * 1000) + 4000,
    dimensionsMm: {
      length: spec.outdoorMm[1] + 60,
      width: spec.outdoorMm[2] + 60,
      height: spec.outdoorMm[0] + 60,
    },
    energy: {
      cooling: spec.classCooling,
      heating: spec.classHeating,
      scaleTop: 'APPP',
      scaleBottom: 'D',
      seer: spec.seer,
      scop: spec.scop,
    },
    capacity: {
      coolingKw: spec.coolingKw,
      heatingKw: spec.heatingKw,
      areaMinM2: spec.areaM2[0],
      areaMaxM2: spec.areaM2[1],
    },
    noise: { indoorDb: spec.noiseIndoorDb[0], outdoorDb: spec.noiseOutdoorDb },
    refrigerant: { type: 'R32', chargeKg: spec.refrigerantChargeKg, gwp: 675 },
    operatingTemp: { minC: spec.operatingTemp[0], maxC: spec.operatingTemp[1] },
    isInverter: true,
    hasWifi: spec.hasWifi,
    translations: withUk(spec.sku, spec.translations),
    attributes,
    variants: [
      {
        sku: spec.sku,
        priceCents: spec.priceCents,
        compareAtPriceCents: spec.compareAtPriceCents,
        costCents: spec.costCents,
        vatRateBp: 2300,
        recyclingFeeCents: 250,
        barcode: spec.barcode,
        isDefault: true,
        inventory: {
          quantityOnHand: spec.stock.onHand,
          reorderPoint: spec.stock.reorderPoint,
          leadTimeDays: spec.stock.leadTimeDays,
        },
      },
    ],
    relations: spec.relations ?? [
      { sku: 'SRV-INST-SPLIT-3M', kind: 'REQUIRED_SERVICE' },
      { sku: 'ACC-BRK-450', kind: 'ACCESSORY' },
      { sku: 'ACC-KIT-3M', kind: 'ACCESSORY' },
    ],
    documents: ['ENERGY_LABEL', 'DATASHEET', 'DECLARATION_CONFORMITY', 'MANUAL'],
    media: {
      main: {
        alt: {
          sk: `${spec.translations.sk.name} — vnútorná jednotka`,
          en: `${spec.translations.en.name} — indoor unit`,
          de: `${spec.translations.de.name} — Innengerät`,
          uk: `${withUk(spec.sku, spec.translations).uk.name} — внутрішній блок`,
        },
      },
      gallery: 3,
    },
  };
}

export function labelOf(cls: EnergyClass): string {
  return {
    APPP: 'A+++',
    APP: 'A++',
    AP: 'A+',
    A: 'A',
    B: 'B',
    C: 'C',
    D: 'D',
    E: 'E',
    F: 'F',
    G: 'G',
  }[cls];
}
