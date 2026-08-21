import { z } from 'zod';
import { FLOORS, PIPE_LENGTHS_M, type InstallationInput } from '../installation.js';

/** Zod contract for the installation configurator (cart / checkout boundaries). */
export const installationInputSchema = z.object({
  pipeLengthM: z.coerce
    .number()
    .refine((v): v is (typeof PIPE_LENGTHS_M)[number] =>
      (PIPE_LENGTHS_M as readonly number[]).includes(v),
    ),
  floor: z.enum(FLOORS),
  condensatePump: z.coerce.boolean().default(false),
});

// Compile-time guarantee that the zod output matches the shared interface.
type Check = z.infer<typeof installationInputSchema> extends InstallationInput ? true : never;
export const installationSchemaMatches: Check = true;
