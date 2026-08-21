'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import {
  beginTotpSetup,
  changePassword,
  confirmTotpSetup,
  disableTotp,
} from '@/lib/admin/actions/auth';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

export function PasswordForm() {
  const [pending, startTransition] = React.useTransition();
  const [v, setV] = React.useState({ current: '', next: '', repeat: '' });
  const [error, setError] = React.useState<string | null>(null);
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        setError(null);
        if (v.next !== v.repeat) {
          setError('Новые пароли не совпадают.');
          return;
        }
        startTransition(async () => {
          const r = await changePassword({ current: v.current, next: v.next });
          if (r.ok) {
            toast('Пароль изменён');
            setV({ current: '', next: '', repeat: '' });
          } else
            setError(
              r.code === 'WRONG'
                ? 'Текущий пароль неверен.'
                : 'Новый пароль должен содержать не менее 12 знаков.',
            );
        });
      }}
    >
      <Field label="Текущий пароль" required>
        <Input
          type="password"
          autoComplete="current-password"
          value={v.current}
          onChange={(e) => setV({ ...v, current: e.target.value })}
        />
      </Field>
      <Field label="Новый пароль" required hint="Минимум 12 знаков; рекомендуем фразу из нескольких слов.">
        <Input
          type="password"
          autoComplete="new-password"
          value={v.next}
          onChange={(e) => setV({ ...v, next: e.target.value })}
        />
      </Field>
      <Field label="Новый пароль ещё раз" required>
        <Input
          type="password"
          autoComplete="new-password"
          value={v.repeat}
          onChange={(e) => setV({ ...v, repeat: e.target.value })}
        />
      </Field>
      {error ? (
        <p role="alert" className="text-sm text-error">
          {error}
        </p>
      ) : null}
      <Button type="submit" loading={pending} className="self-start">
        Сменить пароль
      </Button>
    </form>
  );
}

export function TotpPanel({ enabled }: { enabled: boolean }) {
  const router = useRouter();
  const [pending, startTransition] = React.useTransition();
  const [setup, setSetup] = React.useState<{ secret: string; uri: string } | null>(null);
  const [code, setCode] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);

  if (enabled) {
    return (
      <form
        className="flex flex-col gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          startTransition(async () => {
            const r = await disableTotp(password);
            if (r.ok) {
              toast('2FA выключена');
              setPassword('');
              router.refresh();
            } else setError('Пароль неверен.');
          });
        }}
      >
        <p className="text-sm">
          <span className="rounded bg-success-tint px-1.5 py-0.5 text-xs font-semibold text-success">
            Включена
          </span>{' '}
          При входе требуется код из приложения.
        </p>
        <Field label="Пароль для отключения" required>
          <Input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </Field>
        {error ? (
          <p role="alert" className="text-sm text-error">
            {error}
          </p>
        ) : null}
        <Button type="submit" variant="danger" size="sm" className="self-start" loading={pending}>
          Выключить 2FA
        </Button>
      </form>
    );
  }

  if (!setup) {
    return (
      <div className="flex flex-col gap-3 text-sm">
        <p className="text-steel">
          Рекомендуется для всех учётных записей с доступом к заказам и платежам. Работает с Google Authenticator, Aegis, 1Password и подобными.
        </p>
        <Button
          type="button"
          size="sm"
          className="self-start"
          loading={pending}
          onClick={() => startTransition(async () => setSetup(await beginTotpSetup()))}
        >
          Включить 2FA
        </Button>
      </div>
    );
  }

  return (
    <form
      className="flex flex-col gap-3 text-sm"
      onSubmit={(e) => {
        e.preventDefault();
        startTransition(async () => {
          const r = await confirmTotpSetup(setup.secret, code);
          if (r.ok) {
            toast('2FA включена');
            setSetup(null);
            router.refresh();
          } else setError('Код неверен — проверьте время на телефоне и попробуйте снова.');
        });
      }}
    >
      <p>1. Введите этот ключ в приложение (или откройте ссылку в приложении):</p>
      <p className="data select-all break-all rounded border border-border bg-surface p-2 text-base">
        {setup.secret.replace(/(.{4})/g, '$1 ').trim()}
      </p>
      <a href={setup.uri} className="text-xs">
        Открыть в приложении (otpauth://)
      </a>
      <p>2. Введите 6-значный код из приложения:</p>
      <Field label="Код" required>
        <Input
          data
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={6}
          autoComplete="one-time-code"
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
          className="w-40"
        />
      </Field>
      {error ? (
        <p role="alert" className="text-error">
          {error}
        </p>
      ) : null}
      <div className="flex gap-2">
        <Button type="submit" size="sm" loading={pending} disabled={code.length !== 6}>
          Подтвердить и включить
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={() => setSetup(null)}>
          Отмена
        </Button>
      </div>
    </form>
  );
}
