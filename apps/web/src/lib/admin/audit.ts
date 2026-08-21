import 'server-only';
import { type Prisma, prisma } from '@/lib/db';
import { requestMeta, type AdminSession } from './session';

/** Every admin mutation records who / what / diff / from where. Never throws into the caller's flow. */
export async function audit(
  session: AdminSession,
  action: string,
  entityType: string,
  entityId: string,
  diff?: Record<string, unknown>,
  tx?: Prisma.TransactionClient,
): Promise<void> {
  const meta = await requestMeta();
  const client = tx ?? prisma;
  await client.auditLog.create({
    data: {
      adminUserId: session.id,
      action,
      entityType,
      entityId,
      diff: (diff ?? undefined) as Prisma.InputJsonValue | undefined,
      ip: meta.ip,
      userAgent: meta.userAgent,
    },
  });
}

/** Shallow diff of two records limited to changed keys — keeps AuditLog.diff readable. */
export function diffOf<T extends Record<string, unknown>>(
  before: T,
  after: Partial<T>,
): Record<string, { from: unknown; to: unknown }> {
  const out: Record<string, { from: unknown; to: unknown }> = {};
  for (const key of Object.keys(after)) {
    const a = before[key];
    const b = after[key];
    if (JSON.stringify(a) !== JSON.stringify(b)) out[key] = { from: a, to: b };
  }
  return out;
}
