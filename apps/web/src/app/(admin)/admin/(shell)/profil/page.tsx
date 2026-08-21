import { requireAdmin } from '@/lib/admin/session';
import { prisma } from '@/lib/db';
import { ROLE_LABELS } from '@/lib/admin/permissions';
import { fmt } from '@/lib/admin/format';
import { Card, PageHeader } from '@/components/admin/ui';
import { PasswordForm, TotpPanel } from './profile-forms';

export const dynamic = 'force-dynamic';

export default async function ProfilePage() {
  const session = await requireAdmin();
  const user = await prisma.adminUser.findUniqueOrThrow({
    where: { id: session.id },
    select: {
      email: true,
      displayName: true,
      role: true,
      twoFactorSecret: true,
      lastLoginAt: true,
      createdAt: true,
    },
  });
  const recent = await prisma.auditLog.findMany({
    where: { adminUserId: session.id },
    orderBy: { createdAt: 'desc' },
    take: 10,
    select: { id: true, action: true, entityType: true, entityId: true, createdAt: true, ip: true },
  });
  return (
    <>
      <PageHeader
        title="Мой профиль"
        description={`${user.displayName} · ${user.email} · ${ROLE_LABELS[user.role]}`}
      />
      <div className="grid gap-6 xl:grid-cols-2">
        <Card title="Смена пароля">
          <PasswordForm />
        </Card>
        <Card title="Двухфакторная аутентификация (TOTP)">
          <TotpPanel enabled={Boolean(user.twoFactorSecret)} />
        </Card>
        <Card title="Моя последняя активность" className="xl:col-span-2">
          <div
            tabIndex={0}
            className="overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-frost"
          >
            <table className="w-full min-w-[28rem] text-sm">
              <thead className="text-left text-xs uppercase text-steel">
                <tr>
                  <th className="py-1 pr-3">Время</th>
                  <th className="py-1 pr-3">Действие</th>
                  <th className="py-1 pr-3">Сущность</th>
                  <th className="py-1">IP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {recent.map((r) => (
                  <tr key={r.id}>
                    <td className="data whitespace-nowrap py-1 pr-3">
                      {fmt.dateTime(r.createdAt)}
                    </td>
                    <td className="data py-1 pr-3">{r.action}</td>
                    <td className="data py-1 pr-3">
                      {r.entityType} <span className="text-steel">{r.entityId.slice(0, 16)}</span>
                    </td>
                    <td className="data py-1 text-steel">{r.ip ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </>
  );
}
