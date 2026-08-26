import type { EnergyClass } from '@karpan/db';

const ENERGY_CLASS_LABELS: Readonly<Record<EnergyClass, string>> = {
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
};

/** Pure formatter that is safe to call from both server and client components. */
export function energyClassLabel(energyClass: EnergyClass): string {
  return ENERGY_CLASS_LABELS[energyClass];
}
