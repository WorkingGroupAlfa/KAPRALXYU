'use server';

import { z } from 'zod';
import type { EnquiryStatus } from '@karpan/db';
import { prisma } from '@/lib/db';
import { audit } from '../audit';
import { assertAdmin } from '../session';
import type { ActionResult } from './products';

const statusSchema = z.object({
  id: z.string().min(1),
  status: z.enum(['NEW', 'CONTACTED', 'QUOTED', 'WON', 'LOST']),
});

export async function setLeadStatus(raw: z.input<typeof statusSchema>): Promise<ActionResult> {
  const session = await assertAdmin('leads.edit');
  const parsed = statusSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, code: 'INVALID_INPUT' };
  const before = await prisma.enquiry.findUnique({
    where: { id: parsed.data.id },
    select: { status: true },
  });
  if (!before) return { ok: false, code: 'NOT_FOUND' };
  await prisma.enquiry.update({
    where: { id: parsed.data.id },
    data: { status: parsed.data.status as EnquiryStatus },
  });
  await audit(session, 'LEAD_STATUS_CHANGED', 'Enquiry', parsed.data.id, {
    from: before.status,
    to: parsed.data.status,
  });
  return { ok: true, data: undefined };
}

export async function assignLead(id: string, adminUserId: string | null): Promise<ActionResult> {
  const session = await assertAdmin('leads.edit');
  await prisma.enquiry.update({ where: { id }, data: { assignedAdminId: adminUserId } });
  await audit(session, 'LEAD_ASSIGNED', 'Enquiry', id, { adminUserId });
  return { ok: true, data: undefined };
}
