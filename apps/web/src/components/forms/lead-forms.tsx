'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { z } from 'zod';
import { emailSchema, phoneSchema } from '@karpan/shared';
import { requestCallback, requestSiteVisit } from '@/lib/actions/enquiry';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';

/**
 * Callback request (phone + time window) and site-visit request. Validated on leaving a field, then
 * as you type; errors next to the field explain how to fix them, honeypot + fill-time as bot protection.
 */

const callbackSchema = z.object({
  name: z.string().trim().min(2),
  phone: phoneSchema,
  timeWindow: z.enum(['morning', 'midday', 'afternoon', 'anytime']),
  message: z.string().trim().max(1000).optional(),
});
type CallbackValues = z.infer<typeof callbackSchema>;

export function CallbackForm({ compact, onDone }: { compact?: boolean; onDone?: () => void }) {
  const t = useTranslations('forms');
  const [pending, startTransition] = React.useTransition();
  const [done, setDone] = React.useState(false);
  const startedAt = React.useRef(Date.now());
  const honeypot = React.useRef<HTMLInputElement>(null);
  const form = useForm<CallbackValues>({
    resolver: zodResolver(callbackSchema),
    mode: 'onTouched',
    defaultValues: { timeWindow: 'anytime' },
  });
  const e = form.formState.errors;

  if (done) {
    return (
      <p
        role="status"
        className="rounded border border-success/40 bg-success-tint px-4 py-3 text-success"
      >
        {t('callback.done')}
      </p>
    );
  }

  return (
    <form
      noValidate
      className="grid gap-4"
      onSubmit={form.handleSubmit((values) =>
        startTransition(async () => {
          const r = await requestCallback({
            ...values,
            website: honeypot.current?.value ?? '',
            startedAt: startedAt.current,
            sourceUrl: window.location.href,
          });
          if (r.ok) {
            setDone(true);
            onDone?.();
          } else form.setError('phone', { message: t('errors.phone') });
        }),
      )}
    >
      <Field label={t('name')} required error={e.name ? t('errors.name') : undefined}>
        <Input autoComplete="name" {...form.register('name')} />
      </Field>
      <Field
        label={t('phone')}
        required
        hint={t('phoneHint')}
        error={e.phone ? t('errors.phone') : undefined}
      >
        <Input
          type="tel"
          autoComplete="tel"
          inputMode="tel"
          placeholder={t('phonePlaceholder')}
          data
          {...form.register('phone')}
        />
      </Field>
      <Field label={t('callback.timeWindow')} required>
        <Select
          options={[
            { value: 'anytime', label: t('callback.windows.anytime') },
            { value: 'morning', label: t('callback.windows.morning') },
            { value: 'midday', label: t('callback.windows.midday') },
            { value: 'afternoon', label: t('callback.windows.afternoon') },
          ]}
          {...form.register('timeWindow')}
        />
      </Field>
      {!compact ? (
        <Field label={t('message')} optionalLabel={t('optional')}>
          <Textarea rows={3} {...form.register('message')} />
        </Field>
      ) : null}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
        ref={honeypot}
      />
      <Button type="submit" variant="ember" size="lg" fullWidth loading={pending}>
        {t('callback.submit')}
      </Button>
      <p className="text-xs text-steel">{t('privacyNote')}</p>
    </form>
  );
}

const visitSchema = z.object({
  name: z.string().trim().min(2),
  phone: phoneSchema,
  email: emailSchema.or(z.literal('')).optional(),
  city: z.string().trim().min(2),
  roomAreaM2: z.union([z.coerce.number().int().min(5).max(1000), z.literal('')]).optional(),
  buildingType: z.enum(['flat', 'house', 'office', 'other']),
  message: z.string().trim().max(2000).optional(),
});
type VisitValues = z.input<typeof visitSchema>;

export function SiteVisitForm() {
  const t = useTranslations('forms');
  const [pending, startTransition] = React.useTransition();
  const [done, setDone] = React.useState(false);
  const startedAt = React.useRef(Date.now());
  const honeypot = React.useRef<HTMLInputElement>(null);
  const form = useForm<VisitValues>({
    resolver: zodResolver(visitSchema),
    mode: 'onTouched',
    defaultValues: { buildingType: 'flat', roomAreaM2: '', email: '' },
  });
  const e = form.formState.errors;

  if (done) {
    return (
      <p
        role="status"
        className="rounded border border-success/40 bg-success-tint px-4 py-3 text-success"
      >
        {t('visit.done')}
      </p>
    );
  }

  return (
    <form
      noValidate
      className="grid gap-4 md:grid-cols-2"
      onSubmit={form.handleSubmit((values) =>
        startTransition(async () => {
          const r = await requestSiteVisit({
            website: honeypot.current?.value ?? '',
            name: values.name,
            phone: values.phone,
            email: values.email || undefined,
            city: values.city,
            roomAreaM2:
              values.roomAreaM2 === '' || values.roomAreaM2 === undefined
                ? undefined
                : Number(values.roomAreaM2),
            buildingType: values.buildingType,
            message: values.message,
            startedAt: startedAt.current,
            sourceUrl: window.location.href,
          });
          if (r.ok) setDone(true);
          else form.setError('phone', { message: t('errors.phone') });
        }),
      )}
    >
      <Field label={t('name')} required error={e.name ? t('errors.name') : undefined}>
        <Input autoComplete="name" {...form.register('name')} />
      </Field>
      <Field
        label={t('phone')}
        required
        hint={t('phoneHint')}
        error={e.phone ? t('errors.phone') : undefined}
      >
        <Input
          type="tel"
          autoComplete="tel"
          inputMode="tel"
          placeholder={t('phonePlaceholder')}
          data
          {...form.register('phone')}
        />
      </Field>
      <Field
        label={t('email')}
        optionalLabel={t('optional')}
        error={e.email ? t('errors.email') : undefined}
      >
        <Input type="email" autoComplete="email" {...form.register('email')} />
      </Field>
      <Field label={t('city')} required error={e.city ? t('errors.city') : undefined}>
        <Input autoComplete="address-level2" {...form.register('city')} />
      </Field>
      <Field
        label={t('visit.area')}
        optionalLabel={t('optional')}
        className="md:justify-end"
        error={e.roomAreaM2 ? t('errors.area') : undefined}
      >
        <Input
          type="number"
          inputMode="numeric"
          min={5}
          max={1000}
          suffix="m²"
          {...form.register('roomAreaM2')}
        />
      </Field>
      <Field label={t('visit.buildingType')} required className="md:justify-end">
        <Select
          options={[
            { value: 'flat', label: t('visit.building.flat') },
            { value: 'house', label: t('visit.building.house') },
            { value: 'office', label: t('visit.building.office') },
            { value: 'other', label: t('visit.building.other') },
          ]}
          {...form.register('buildingType')}
        />
      </Field>
      <Field label={t('message')} optionalLabel={t('optional')} className="md:col-span-2">
        <Textarea
          rows={4}
          placeholder={t('visit.messagePlaceholder')}
          {...form.register('message')}
        />
      </Field>
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
        ref={honeypot}
      />
      <div className="md:col-span-2">
        <Button type="submit" variant="ember" size="lg" fullWidth loading={pending}>
          {t('visit.submit')}
        </Button>
        <p className="mt-3 text-xs text-steel">{t('privacyNote')}</p>
      </div>
    </form>
  );
}
