'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { createAdminUser } from '@/lib/admin/actions/users';
import { ROLE_LABELS } from '@/lib/admin/permissions';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';

const ROLE_OPTIONS = (Object.keys(ROLE_LABELS) as Array<keyof typeof ROLE_LABELS>).map((r) => ({
  value: r,
  label: ROLE_LABELS[r],
}));

/** Generates a readable 16-char password from a URL-safe alphabet (client-side; sent once). */
function generatePassword(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789-_';
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('');
}

export function NewUserForm() {
  const router = useRouter();
  const [pending, startTransition] = React.useTransition();
  const [v, setV] = React.useState({
    email: '',
    displayName: '',
    role: 'SUPPORT' as keyof typeof ROLE_LABELS,
    password: '',
  });
  const [error, setError] = React.useState<string | null>(null);
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        setError(null);
        startTransition(async () => {
          const r = await createAdminUser(v);
          if (r.ok) {
            toast('Пользователь создан');
            router.push('/admin/uzivatelia');
          } else setError(r.message ?? 'Проверьте поля.');
        });
      }}
    >
      <Field label="E-mail" required>
        <Input
          type="email"
          data
          autoComplete="off"
          value={v.email}
          onChange={(e) => setV({ ...v, email: e.target.value })}
        />
      </Field>
      <Field label="Имя и фамилия" required>
        <Input
          value={v.displayName}
          onChange={(e) => setV({ ...v, displayName: e.target.value })}
        />
      </Field>
      <Field label="Роль" required>
        <Select
          value={v.role}
          onChange={(e) => setV({ ...v, role: e.target.value as keyof typeof ROLE_LABELS })}
          options={ROLE_OPTIONS}
        />
      </Field>
      <Field label="Начальный пароль" required hint="Минимум 12 знаков. Показывается только сейчас.">
        <div className="flex gap-2">
          <Input
            type="text"
            data
            autoComplete="new-password"
            value={v.password}
            onChange={(e) => setV({ ...v, password: e.target.value })}
          />
          <Button
            type="button"
            variant="secondary"
            onClick={() => setV({ ...v, password: generatePassword() })}
          >
            Сгенерировать
          </Button>
        </div>
      </Field>
      {error ? (
        <p role="alert" className="text-sm text-error">
          {error}
        </p>
      ) : null}
      <Button type="submit" loading={pending} className="self-start">
        Создать пользователя
      </Button>
    </form>
  );
}
