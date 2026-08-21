'use client';

import * as React from 'react';
import { login } from '@/lib/admin/actions/auth';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

const MESSAGES = {
  INVALID: 'E-mail или пароль неверны. Проверьте данные и попробуйте снова.',
  INACTIVE: 'Учётная запись отключена. Обратитесь к владельцу аккаунта.',
  TOTP_REQUIRED: 'Введите 6-значный код из приложения-аутентификатора.',
  TOTP_INVALID: 'Код из приложения неверен. Проверьте время на телефоне и попробуйте снова.',
} as const;

export function LoginForm({ next }: { next?: string }) {
  const [pending, startTransition] = React.useTransition();
  const [error, setError] = React.useState<keyof typeof MESSAGES | null>(null);
  const [needTotp, setNeedTotp] = React.useState(false);
  const [values, setValues] = React.useState({ email: '', password: '', totp: '' });

  return (
    <form
      className="flex flex-col gap-4 rounded border border-border bg-paper p-6"
      onSubmit={(e) => {
        e.preventDefault();
        setError(null);
        startTransition(async () => {
          const result = await login({ ...values, next });
          // A successful login redirects on the server; only failures come back.
          if (result && !result.ok) {
            setError(result.code);
            if (result.code === 'TOTP_REQUIRED' || result.code === 'TOTP_INVALID')
              setNeedTotp(true);
          }
        });
      }}
    >
      <Field label="E-mail" required>
        <Input
          type="email"
          autoComplete="username"
          value={values.email}
          onChange={(e) => setValues({ ...values, email: e.target.value })}
          autoFocus
        />
      </Field>
      <Field label="Пароль" required>
        <Input
          type="password"
          autoComplete="current-password"
          value={values.password}
          onChange={(e) => setValues({ ...values, password: e.target.value })}
        />
      </Field>
      {needTotp ? (
        <Field
          label="Код из приложения-аутентификатора"
          required
          hint="6 цифр, меняется каждые 30 секунд."
        >
          <Input
            inputMode="numeric"
            autoComplete="one-time-code"
            data
            value={values.totp}
            onChange={(e) => setValues({ ...values, totp: e.target.value })}
            autoFocus
          />
        </Field>
      ) : null}
      {error ? (
        <p
          role="alert"
          className="rounded border border-error/40 bg-error-tint px-3 py-2 text-sm text-error"
        >
          {MESSAGES[error]}
        </p>
      ) : null}
      <Button type="submit" size="lg" loading={pending}>
        Войти
      </Button>
    </form>
  );
}
