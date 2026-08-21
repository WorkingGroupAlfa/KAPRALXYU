import { requireAdmin } from '@/lib/admin/session';
import { Card, PageHeader } from '@/components/admin/ui';
import { NewUserForm } from './new-user-form';

export default async function NewUserPage() {
  await requireAdmin('users.manage');
  return (
    <>
      <PageHeader
        title="Новый пользователь"
        description="Передайте пароль по защищённому каналу; пользователь сменит его в профиле и включит 2FA."
      />
      <Card className="max-w-xl">
        <NewUserForm />
      </Card>
    </>
  );
}
