'use server';

import { z } from 'zod';
import { emailSchema } from '@karpan/shared';
import { prisma } from '@/lib/db';
import { limitAction } from '@/lib/rate-limit';

/**
 * GDPR data-subject request (access / erasure / rectification) from the privacy page.
 * Creates a DataRequest the admin handles under Compliance (export JSON, anonymise, status).
 * Anti-bot: honeypot + fill time; per-e-mail throttle so the queue cannot be flooded.
 */
const schema = z.object({
  email: emailSchema,
  kind: z.enum(['ACCESS', 'ERASURE', 'RECTIFICATION']),
  message: z.string().trim().max(2000).optional(),
  website: z.string().max(0).optional(),
  startedAt: z.coerce.number().optional(),
});
export type DataRequestInput = z.input<typeof schema>;

export type DataRequestResult = { ok: true } | { ok: false; code: 'INVALID_INPUT' | 'TOO_MANY' };

export async function submitDataRequest(raw: DataRequestInput): Promise<DataRequestResult> {
  if (!(await limitAction('dataRequest', 5, 60 * 60_000)).ok)
    return { ok: false, code: 'TOO_MANY' };
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return { ok: false, code: 'INVALID_INPUT' };
  const d = parsed.data;
  if (d.website || (d.startedAt && Date.now() - d.startedAt < 1500)) return { ok: true }; // silently drop bots
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const recent = await prisma.dataRequest.count({
    where: { email: d.email, requestedAt: { gte: since } },
  });
  if (recent >= 3) return { ok: false, code: 'TOO_MANY' };
  await prisma.dataRequest.create({
    data: { email: d.email, kind: d.kind, message: d.message || null },
  });
  return { ok: true };
}
