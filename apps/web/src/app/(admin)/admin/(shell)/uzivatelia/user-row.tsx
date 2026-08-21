'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { resetAdminPassword, updateAdminUser } from '@/lib/admin/actions/users';
import { ROLE_LABELS } from '@/lib/admin/permissions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';

interface UserView {
  id: string;
  email: string;
  displayName: string;
  role: keyof typeof ROLE_LABELS;
  isActive: boolean;
  has2fa: boolean;
  lastLoginAt: string | null;
  createdAt: string;
}

const ROLE_OPTIONS = (Object.keys(ROLE_LABELS) as Array<keyof typeof ROLE_LABELS>).map((r) => ({
  value: r,
  label: ROLE_LABELS[r],
}));

export function UserRow({ user, isSelf }: { user: UserView; isSelf: boolean }) {
  const router = useRouter();
  const [pending, startTransition] = React.useTransition();
  const [v, setV] = React.useState({
    displayName: user.displayName,
    role: user.role,
    isActive: user.isActive,
  });
  const [resetOpen, setResetOpen] = React.useState(false);
  const [newPassword, setNewPassword] = React.useState('');
  const dirty =
    v.displayName !== user.displayName || v.role !== user.role || v.isActive !== user.isActive;

  const save = () =>
    startTransition(async () => {
      const r = await updateAdminUser({ id: user.id, ...v });
      toast(r.ok ? 'Пользователь сохранён' : (r.message ?? 'Не удалось сохранить.'));
      router.refresh();
    });
  const reset = () =>
    startTransition(async () => {
      const r = await resetAdminPassword(user.id, newPassword);
      toast(
        r.ok
          ? 'Пароль установлен, 2FA сброшена. Передайте его пользователю по защищённому каналу.'
          : (r.message ?? 'Не удалось выполнить сброс.'),
      );
      if (r.ok) {
        setResetOpen(false);
        setNewPassword('');
      }
    });

  return (
    <div
      className={`rounded border border-border p-3 text-sm ${user.isActive ? '' : 'opacity-60'}`}
    >
      <div className="grid gap-2 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_160px_auto_auto] md:items-center [&>*]:min-w-0">
        <div>
          <span className="data break-token block font-semibold">{user.email}</span>
          <span className="text-xs text-steel">
            {user.lastLoginAt ? `Последний вход ${user.lastLoginAt}` : 'Ещё не входил'}{' '}
            · с {user.createdAt} · {user.has2fa ? '2FA включена' : '2FA выключена'}
            {isSelf ? ' · вы' : ''}
          </span>
        </div>
        <Input
          aria-label="Имя"
          value={v.displayName}
          onChange={(e) => setV({ ...v, displayName: e.target.value })}
          className="h-9"
        />
        <Select
          aria-label="Роль"
          value={v.role}
          onChange={(e) => setV({ ...v, role: e.target.value as UserView['role'] })}
          options={ROLE_OPTIONS}
          disabled={isSelf}
          className="h-9"
        />
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            className="size-5 shrink-0 accent-frost"
            checked={v.isActive}
            disabled={isSelf}
            onChange={(e) => setV({ ...v, isActive: e.target.checked })}
          />{' '}
          Активен
        </label>
        <span className="flex gap-2">
          <Button type="button" size="sm" disabled={!dirty} loading={pending} onClick={save}>
            Сохранить
          </Button>
          <Button type="button" size="sm" variant="ghost" onClick={() => setResetOpen((o) => !o)}>
            Сбросить пароль
          </Button>
        </span>
      </div>
      {resetOpen ? (
        <form
          className="mt-3 flex flex-wrap items-center gap-2 border-t border-border pt-3"
          onSubmit={(e) => {
            e.preventDefault();
            reset();
          }}
        >
          <Input
            type="text"
            data
            className="h-9 w-72"
            placeholder="Новый пароль (мин. 12 знаков)"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            aria-label="Новый пароль"
            autoComplete="off"
          />
          <Button
            type="submit"
            size="sm"
            variant="danger"
            disabled={newPassword.length < 12}
            loading={pending}
          >
            Задать пароль и сбросить 2FA
          </Button>
        </form>
      ) : null}
    </div>
  );
}
