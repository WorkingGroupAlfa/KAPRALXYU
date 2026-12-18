'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { z } from 'zod';
import { emailSchema } from '@karpan/shared';
import { submitDataRequest } from '@/lib/actions/data-request';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';

const schema = z.object({
  email: emailSchema,
  kind: z.enum(['ACCESS', 'ERASURE', 'RECTIFICATION']),
  message: z.string().trim().max(2000).optional(),
});
type Values = z.infer<typeof schema>;

/** "Exercise your rights" form on the privacy page → DataRequest (admin: Compliance). */
export function DataRequestForm() {
  const t = useTranslations('dataRequest');
  const [pending, startTransition] = React.useTransition();
  const [status, setStatus] = React.useState<'idle' | 'done' | 'tooMany'>('idle');
  const startedAt = React.useRef(Date.now());
  const honeypot = React.useRef<HTMLInputElement>(null);
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    defaultValues: { kind: 'ACCESS' },
  });
  const e = form.formState.errors;

  if (status === 'done') {
    return (
      <p
        role="status"
        className="mt-4 rounded border border-success/40 bg-success-tint px-4 py-3 text-success"
      >
        {t('done')}
      </p>
    );
  }

  return (
    <form
      noValidate
      className="mt-4 grid max-w-xl gap-4 rounded border border-border bg-paper p-5"
      onSubmit={form.handleSubmit((values) =>
        startTransition(async () => {
          const r = await submitDataRequest({
            ...values,
            website: honeypot.current?.value ?? '',
            startedAt: startedAt.current,
          });
          if (r.ok) setStatus('done');
          else if (r.code === 'TOO_MANY') setStatus('tooMany');
          else form.setError('email', { message: t('errors.email') });
        }),
      )}
    >
      <Field
        label={t('email')}
        required
        hint={t('emailHint')}
        error={e.email ? t('errors.email') : undefined}
      >
        <Input type="email" autoComplete="email" inputMode="email" {...form.register('email')} />
      </Field>
      <Field label={t('kind')} required>
        <Select
          options={[
            { value: 'ACCESS', label: t('kinds.ACCESS') },
            { value: 'ERASURE', label: t('kinds.ERASURE') },
            { value: 'RECTIFICATION', label: t('kinds.RECTIFICATION') },
          ]}
          {...form.register('kind')}
        />
      </Field>
      <Field label={t('message')} optionalLabel={t('optional')} hint={t('messageHint')}>
        <Textarea rows={4} {...form.register('message')} />
      </Field>
      {/* Honeypot: hidden from people, filled by naive bots. */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
        ref={honeypot}
      />
      {status === 'tooMany' ? (
        <p
          role="alert"
          className="rounded border border-error/40 bg-error-tint px-3 py-2 text-sm text-error"
        >
          {t('errors.tooMany')}
        </p>
      ) : null}
      <Button type="submit" loading={pending} className="justify-self-start">
        {t('submit')}
      </Button>
      <p className="text-xs text-steel">{t('privacyNote')}</p>
    </form>
  );
}
