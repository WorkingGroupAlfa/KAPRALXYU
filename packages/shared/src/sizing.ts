import { z } from 'zod';

/**
 * Cooling/heating capacity estimate for residential rooms (rule-of-thumb method used by
 * Slovak installers: W per m² adjusted for envelope quality and room use).
 * Pure function — used by the home-page calculator, the product recommendation query
 * and later by the admin sizing enquiry screen.
 */

export const ROOM_TYPES = ['living', 'bedroom', 'office', 'attic', 'server'] as const;
export const INSULATION_LEVELS = ['new', 'insulated', 'uninsulated'] as const;

export type RoomType = (typeof ROOM_TYPES)[number];
export type InsulationLevel = (typeof INSULATION_LEVELS)[number];

export const sizingInputSchema = z.object({
  areaM2: z.coerce.number().int().min(5).max(200),
  roomType: z.enum(ROOM_TYPES),
  insulation: z.enum(INSULATION_LEVELS),
  /** Optional refinements (product page / enquiry). */
  ceilingHeightM: z.coerce.number().min(2.2).max(4.5).optional(),
  occupants: z.coerce.number().int().min(0).max(20).optional(),
  glazingAreaM2: z.coerce.number().min(0).max(60).optional(),
  orientation: z.enum(['N', 'E', 'S', 'W']).optional(),
});

export type SizingInput = z.infer<typeof sizingInputSchema>;

export interface SizingResult {
  coolingKw: number;
  heatingKw: number;
  /** Capacity window a product should fall into to be recommended. */
  matchMinKw: number;
  matchMaxKw: number;
}

/** Base cooling load per m² by envelope quality (W/m², 2.6 m ceiling). */
const BASE_W_PER_M2: Record<InsulationLevel, number> = {
  new: 80,
  insulated: 100,
  uninsulated: 130,
};

/** Room-use factor: internal gains, occupancy pattern, roof exposure. */
const ROOM_FACTOR: Record<RoomType, number> = {
  living: 1.0,
  bedroom: 0.9,
  office: 1.15,
  attic: 1.3,
  server: 1.6,
};

const ORIENTATION_FACTOR = { N: 0.95, E: 1.0, W: 1.05, S: 1.1 } as const;

function roundToTenth(value: number): number {
  return Math.round(value * 10) / 10;
}

export function calculateSizing(input: SizingInput): SizingResult {
  const base = BASE_W_PER_M2[input.insulation] * ROOM_FACTOR[input.roomType];
  let watts = input.areaM2 * base;

  if (input.ceilingHeightM && input.ceilingHeightM > 2.6) {
    watts *= input.ceilingHeightM / 2.6;
  }
  if (input.orientation) {
    watts *= ORIENTATION_FACTOR[input.orientation];
  }
  if (input.occupants && input.occupants > 2) {
    watts += (input.occupants - 2) * 100; // ~100 W sensible heat per extra person
  }
  if (input.glazingAreaM2) {
    watts += input.glazingAreaM2 * 40; // solar gains through glazing
  }

  const coolingKw = roundToTenth(Math.max(1.5, watts / 1000));
  // Heating demand in SK is typically ~10 % above cooling for the same room; units are sized on cooling.
  const heatingKw = roundToTenth(coolingKw * 1.1);

  return {
    coolingKw,
    heatingKw,
    matchMinKw: roundToTenth(coolingKw * 0.9),
    // Small rooms must still surface the smallest (2.5 kW) class: at least +1 kW headroom.
    matchMaxKw: roundToTenth(Math.max(coolingKw * 1.4, coolingKw + 1.0)),
  };
}
