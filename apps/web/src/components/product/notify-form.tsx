'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { requestBackInStock } from '@/lib/actions/enquiry';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

/** Sold-out state is not a dead end: e-mail notification + alternatives (rendered by the page). */
export function NotifyForm({ productId }: { productId: string }) {
  const t = useTranslations('product.notify');
  const [email, setEmail] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);
  const [done, setDone] = React.useState(false);
  const [pending, startTransition] = React.useTransition();
  const startedAt = React.useRef(Date.now());
  const honeypot = React.useRef<HTMLInputElement>(null);

  if (done) {
    return (
      <p
        role="status"
        className="rounded border border-success/40 bg-success-tint px-4 py-3 text-success"
      >
        {t('done', { email })}
      </p>
    );
  }

  return (
    <form
      id="notify"
      className="flex flex-col gap-3 sm:flex-row sm:items-end"
      onSubmit={(e) => {
        e.preventDefault();
        setError(null);
        startTransition(async () => {
          const r = await requestBackInStock({
            productId,
            email,
            website: honeypot.current?.value ?? '',
            startedAt: startedAt.current,
          });
          if (r.ok) setDone(true);
          else setError(t('invalidEmail'));
        });
      }}
    >
      <Field label={t('email')} required error={error} className="flex-1">
        <Input
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={t('emailPlaceholder')}
        />
      </Field>
      {/* Honeypot: hidden from users, filled by bots. */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
        ref={honeypot}
      />
      <Button type="submit" variant="secondary" size="md" loading={pending}>
        {t('submit')}
      </Button>
    </form>
  );
}
