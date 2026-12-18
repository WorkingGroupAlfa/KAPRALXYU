'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';

const SERVICES = ['install', 'supplyInstall', 'service', 'advice'] as const;

/**
 * PLACEHOLDER: the enquiry form has no backend yet. Nothing is sent or stored, and the visitor is
 * told so on submit. TODO: wire it to the enquiry processing once that exists.
 */
export function HeroForm({ phone }: { phone: { display: string; href: string } }) {
  const t = useTranslations('home.hero.form');
  const [submitted, setSubmitted] = React.useState(false);

  return (
    <form
      className="grid grid-cols-2 items-end gap-3 rounded bg-paper p-4 text-ink shadow-raised md:gap-4 md:p-6 lg:grid-cols-[1fr_1fr_1fr_auto]"
      aria-label={t('label')}
      onSubmit={(e) => {
        e.preventDefault();
        setSubmitted(true);
      }}
    >
      <Field label={t('name')} required>
        <Input name="name" autoComplete="name" minLength={2} placeholder={t('namePlaceholder')} />
      </Field>
      <Field label={t('phone')} required>
        <Input
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="+421 …"
          minLength={9}
        />
      </Field>
      <Field label={t('service')} className="col-span-2 lg:col-span-1">
        <Select
          name="service"
          defaultValue="install"
          options={SERVICES.map((value) => ({ value, label: t(`services.${value}`) }))}
        />
      </Field>
      <Button type="submit" variant="ember" className="col-span-2 lg:col-span-1">
        {t('submit')}
      </Button>
      {submitted ? (
        <p role="status" className="col-span-full text-sm text-ink">
          {t('notReady')}{' '}
          <a href={phone.href} className="link-fill data font-semibold">
            {phone.display}
          </a>
        </p>
      ) : null}
    </form>
  );
}
