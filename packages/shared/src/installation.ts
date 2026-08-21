import type { Cents } from './money.js';

/**
 * "Cena s montážou" — full cost of ownership calculator for split systems.
 * Tariffs come from Setting rows (installation.*) so the shop owner can change them
 * without a deploy; defaults below mirror the seed.
 */

export const PIPE_LENGTHS_M = [3, 5, 7, 10, 15] as const;
export const FLOORS = ['0', '1', '2', '3', '4+'] as const;

/** Validated shape lives in ./schemas/installation.ts (zod) — kept apart so client bundles that only
 * quote prices do not pull zod in. */
export interface InstallationInput {
  pipeLengthM: (typeof PIPE_LENGTHS_M)[number];
  floor: (typeof FLOORS)[number];
  condensatePump: boolean;
}

export interface InstallationTariff {
  baseCents: Cents; // labour, up to includedPipeLengthM
  includedPipeLengthM: number;
  extraMetreCents: Cents; // labour per extra metre
  materialsCents: Cents; // standard kit up to includedPipeLengthM
  extraMetreMaterialCents: Cents; // material per extra metre
  floorSurchargeCents: Cents; // work at height from floorSurchargeFrom upwards
  floorSurchargeFrom: number;
  condensatePumpCents: Cents;
}

export const DEFAULT_INSTALLATION_TARIFF: InstallationTariff = {
  baseCents: 32000,
  includedPipeLengthM: 3,
  extraMetreCents: 2500,
  materialsCents: 9500,
  extraMetreMaterialCents: 1500,
  floorSurchargeCents: 9000,
  floorSurchargeFrom: 3,
  condensatePumpCents: 12000,
};

export interface InstallationQuote {
  deviceCents: Cents;
  labourCents: Cents;
  materialsCents: Cents;
  surchargesCents: Cents;
  totalCents: Cents;
  lines: Array<{ key: 'device' | 'labour' | 'materials' | 'floor' | 'pump'; cents: Cents }>;
}

export function quoteInstallation(
  deviceCents: Cents,
  input: InstallationInput,
  tariff: InstallationTariff = DEFAULT_INSTALLATION_TARIFF,
): InstallationQuote {
  const extraMetres = Math.max(0, input.pipeLengthM - tariff.includedPipeLengthM);
  const labourCents = tariff.baseCents + extraMetres * tariff.extraMetreCents;
  const materialsCents = tariff.materialsCents + extraMetres * tariff.extraMetreMaterialCents;
  const floorNumber = input.floor === '4+' ? 4 : Number(input.floor);
  const floorCents = floorNumber >= tariff.floorSurchargeFrom ? tariff.floorSurchargeCents : 0;
  const pumpCents = input.condensatePump ? tariff.condensatePumpCents : 0;
  const surchargesCents = floorCents + pumpCents;
  const totalCents = deviceCents + labourCents + materialsCents + surchargesCents;

  const lines: InstallationQuote['lines'] = [
    { key: 'device', cents: deviceCents },
    { key: 'labour', cents: labourCents },
    { key: 'materials', cents: materialsCents },
  ];
  if (floorCents) lines.push({ key: 'floor', cents: floorCents });
  if (pumpCents) lines.push({ key: 'pump', cents: pumpCents });

  return { deviceCents, labourCents, materialsCents, surchargesCents, totalCents, lines };
}
