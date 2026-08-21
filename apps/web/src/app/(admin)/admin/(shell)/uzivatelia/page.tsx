import Link from 'next/link';
import { Plus } from 'lucide-react';
import { requireAdmin } from '@/lib/admin/session';
import { prisma } from '@/lib/db';
import { fmt } from '@/lib/admin/format';
import { ROLE_LABELS } from '@/lib/admin/permissions';
import { Card, PageHeader } from '@/components/admin/ui';
import { buttonClassName } from '@/components/ui/button';
import { UserRow } from './user-row';

export const dynamic = 'force-dynamic';

export default async function UsersPage() {
  const session = await requireAdmin('users.manage');
  const users = await prisma.adminUser.findMany({
    orderBy: [{ isActive: 'desc' }, { role: 'asc' }, { displayName: 'asc' }],
    select: {
      id: true,
      email: true,
      displayName: true,
      role: true,
      isActive: true,
      lastLoginAt: true,
      twoFactorSecret: true,
      createdAt: true,
    },
  });
  return (
    <>
      <PageHeader
        title="Пользователи"
        description="Учётные записи админки и их роли. Права ролей заданы в коде (lib/admin/permissions.ts)."
        actions={
          <Link href="/admin/uzivatelia/novy" className={buttonClassName('primary', 'sm')}>
            <Plus className="size-4" aria-hidden="true" strokeWidth={2} /> Новый пользователь
          </Link>
        }
      />
      <Card>
        <div className="mb-3 grid gap-1 text-xs text-steel md:grid-cols-5">
          {(Object.keys(ROLE_LABELS) as Array<keyof typeof ROLE_LABELS>).map((r) => (
            <span key={r}>
              <strong className="text-ink">{ROLE_LABELS[r]}</strong> — {ROLE_HINT[r]}
            </span>
          ))}
        </div>
        <div className="flex flex-col gap-2">
          {users.map((u) => (
            <UserRow
              key={u.id}
              user={{
                id: u.id,
                email: u.email,
                displayName: u.displayName,
                role: u.role,
                isActive: u.isActive,
                has2fa: Boolean(u.twoFactorSecret),
                lastLoginAt: u.lastLoginAt ? fmt.dateTime(u.lastLoginAt) : null,
                createdAt: fmt.date(u.createdAt),
              }}
              isSelf={u.id === session.id}
            />
          ))}
        </div>
      </Card>
    </>
  );
}

const ROLE_HINT: Record<keyof typeof ROLE_LABELS, string> = {
  OWNER: 'всё, включая настройки и пользователей',
  MANAGER: 'товары, цены, склад, заказы, платежи, запросы, контент',
  CONTENT: 'товары без цен, переводы, медиа, контент',
  WAREHOUSE: 'склад и статусы заказов',
  SUPPORT: 'заказы (статусы, заметки), запросы, просмотр GDPR',
};
