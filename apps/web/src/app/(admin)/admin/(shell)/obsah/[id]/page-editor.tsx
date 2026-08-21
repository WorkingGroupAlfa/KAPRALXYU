'use client';

import * as React from 'react';
import { useFieldArray, useForm, type UseFormReturn } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import type { z } from 'zod';
import { pageFormSchema, type PageFormValues } from '@/lib/admin/schemas/content';
import { deletePage, savePage } from '@/lib/admin/actions/content';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';

type Output = z.output<typeof pageFormSchema>;
type Form = UseFormReturn<PageFormValues, unknown, Output>;

const LOCALES = [
  { key: 'sk', label: 'SK — словацкий' },
  { key: 'en', label: 'EN — английский' },
  { key: 'de', label: 'DE — немецкий' },
  { key: 'uk', label: 'UK — украинский' },
] as const;

/** Page/guide editor: 3-column translations, HTML body, FAQ rows, publish state, delete with typed key. */
export function PageEditor({
  pageId,
  initialValues,
  categories,
}: {
  pageId: string | null;
  initialValues: PageFormValues;
  categories: Array<{ key: string; name: string }>;
}) {
  const router = useRouter();
  const form: Form = useForm<PageFormValues, unknown, Output>({
    resolver: zodResolver(pageFormSchema),
    defaultValues: initialValues,
  });
  const { register, handleSubmit, control } = form;
  const faq = useFieldArray({ control, name: 'faq' });
  const [pending, startTransition] = React.useTransition();
  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const [confirmKey, setConfirmKey] = React.useState('');

  const onSubmit = handleSubmit((values) => {
    startTransition(async () => {
      const r = await savePage(pageId, values);
      if (!r.ok) {
        toast(r.message ?? 'Не удалось сохранить.');
        return;
      }
      toast('Сохранено');
      if (!pageId) router.push(`/admin/obsah/${r.data.id}`);
      else router.refresh();
    });
  });

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6" noValidate>
      <div className="grid gap-4 rounded border border-border bg-paper p-4 md:grid-cols-4">
        <Field label="Ключ (внутренний)" required hint="напр. vop, gdpr, guide-seer-scop">
          <Input data {...register('key')} />
        </Field>
        <Field label="Тип" required>
          <Select
            options={[
              { value: 'GUIDE', label: 'Статья (советы)' },
              { value: 'LEGAL', label: 'Правовая страница' },
              { value: 'LANDING', label: 'Лендинг' },
            ]}
            {...register('template')}
          />
        </Field>
        <Field label="Связанная категория">
          <Select
            options={[
              { value: '', label: '—' },
              ...categories.map((c) => ({ value: c.key, label: c.name })),
            ]}
            {...register('relatedCategoryKey', { setValueAs: (v) => (v === '' ? null : v) })}
          />
        </Field>
        <Field label="Дата публикации">
          <Input
            type="date"
            data
            {...register('publishedAt', {
              setValueAs: (v) => (v ? new Date(v as string).toISOString() : null),
            })}
            defaultValue={initialValues.publishedAt ? initialValues.publishedAt.slice(0, 10) : ''}
          />
        </Field>
        <label className="flex items-center gap-2 text-sm md:col-span-4">
          <input
            type="checkbox"
            className="size-5 shrink-0 accent-frost"
            {...register('isActive')}
          />
          Активна (видна на сайте)
        </label>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        {LOCALES.map((l) => (
          <fieldset key={l.key} className="rounded border border-border bg-paper p-4">
            <legend className="px-1 text-sm font-semibold">{l.label}</legend>
            <div className="flex flex-col gap-3">
              <Field label="Название" required={l.key === 'sk'}>
                <Input {...register(`translations.${l.key}.title`)} />
              </Field>
              <Field label="Slug (URL)" required={l.key === 'sk'}>
                <Input data {...register(`translations.${l.key}.slug`)} />
              </Field>
              <Field label="Краткое описание">
                <Textarea rows={2} {...register(`translations.${l.key}.excerpt`)} />
              </Field>
              <Field label="Содержимое (HTML)">
                <Textarea
                  rows={18}
                  className="data text-xs"
                  {...register(`translations.${l.key}.bodyHtml`)}
                />
              </Field>
              <Field label="Meta title">
                <Input {...register(`translations.${l.key}.metaTitle`)} />
              </Field>
              <Field label="Meta description">
                <Textarea rows={2} {...register(`translations.${l.key}.metaDescription`)} />
              </Field>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  className="size-5 shrink-0 accent-frost"
                  {...register(`translations.${l.key}.noIndex`)}
                />
                noindex
              </label>
            </div>
          </fieldset>
        ))}
      </div>

      <section className="rounded border border-border bg-paper p-4">
        <h2 className="text-base font-semibold">FAQ (JSON-LD FAQPage)</h2>
        <div className="mt-3 flex flex-col gap-2">
          {faq.fields.map((f, i) => (
            <div key={f.id} className="grid gap-2 md:grid-cols-[80px_1fr_2fr_auto]">
              <select
                className="h-10 rounded border border-border-strong bg-paper px-1 text-sm min-w-0 max-w-full"
                {...register(`faq.${i}.locale`)}
              >
                <option value="SK">SK</option>
                <option value="EN">EN</option>
                <option value="DE">DE</option>
              </select>
              <input
                placeholder="Вопрос"
                className="h-10 rounded border border-border-strong px-2 text-sm min-w-0 max-w-full"
                {...register(`faq.${i}.question`)}
              />
              <input
                placeholder="Ответ"
                className="h-10 rounded border border-border-strong px-2 text-sm min-w-0 max-w-full"
                {...register(`faq.${i}.answer`)}
              />
              <button
                type="button"
                aria-label="Удалить"
                onClick={() => faq.remove(i)}
                className="rounded p-2 text-steel hover:text-error"
              >
                <Trash2 className="size-4" aria-hidden="true" strokeWidth={1.5} />
              </button>
            </div>
          ))}
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="self-start"
            onClick={() => faq.append({ locale: 'SK', question: '', answer: '' })}
          >
            <Plus className="size-4" aria-hidden="true" strokeWidth={2} /> Добавить вопрос
          </Button>
        </div>
      </section>

      <div className="flex flex-wrap gap-2">
        <Button type="submit" loading={pending}>
          Сохранить
        </Button>
        {pageId ? (
          <Button type="button" variant="ghost" onClick={() => setDeleteOpen(true)}>
            Удалить страницу
          </Button>
        ) : null}
      </div>

      <Dialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Удалить страницу"
        description="Необратимое действие — страница, её переводы и FAQ будут удалены. Для подтверждения введите ключ страницы."
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteOpen(false)}>
              Отмена
            </Button>
            <Button
              variant="danger"
              disabled={confirmKey !== initialValues.key}
              onClick={() =>
                startTransition(async () => {
                  if (!pageId) return;
                  const r = await deletePage(pageId, confirmKey);
                  if (!r.ok) {
                    toast(r.message ?? 'Не удалось удалить.');
                    return;
                  }
                  toast('Страница удалена');
                  router.push('/admin/obsah');
                })
              }
            >
              Удалить
            </Button>
          </>
        }
      >
        <Field label={`Введите ${initialValues.key}`}>
          <Input
            data
            value={confirmKey}
            onChange={(e) => setConfirmKey(e.target.value)}
            data-autofocus
          />
        </Field>
      </Dialog>
    </form>
  );
}
