import { requireAdmin } from '@/lib/admin/session';
import { can } from '@/lib/admin/permissions';
import { prisma } from '@/lib/db';
import { PageHeader } from '@/components/admin/ui';
import { LeadsBoard } from './leads-board';

export const dynamic = 'force-dynamic';

/** Leads kanban: NEW → CONTACTED → QUOTED → WON / LOST, with assignment. */
export default async function LeadsPage() {
  const session = await requireAdmin('leads.view');
  const [enquiries, admins] = await Promise.all([
    prisma.enquiry.findMany({
      orderBy: { createdAt: 'desc' },
      take: 300,
      include: { assignedAdmin: { select: { id: true, displayName: true } } },
    }),
    prisma.adminUser.findMany({
      where: { isActive: true },
      select: { id: true, displayName: true },
      orderBy: { displayName: 'asc' },
    }),
  ]);
  return (
    <>
      <PageHeader
        title="Запросы"
        description="Заявки на расчёт, коммерческое предложение, сервис и обратный звонок. Перетаскивайте между колонками, назначайте сотрудника."
      />
      <LeadsBoard
        leads={enquiries.map((e) => ({
          id: e.id,
          type: e.type,
          status: e.status,
          name: e.name,
          phone: e.phone,
          email: e.email,
          city: e.city,
          roomAreaM2: e.roomAreaM2,
          buildingType: e.buildingType,
          preferredTimeWindow: e.preferredTimeWindow,
          message: e.message,
          sourceUrl: e.sourceUrl,
          createdAt: e.createdAt.toISOString(),
          assignedAdminId: e.assignedAdminId,
          assignedName: e.assignedAdmin?.displayName ?? null,
        }))}
        admins={admins}
        canEdit={can(session.role, 'leads.edit')}
      />
    </>
  );
}
