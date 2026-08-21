'use client';

import * as React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { saveCategoryFaq } from '@/lib/admin/actions/content';
import { Button } from '@/components/ui/button';
import type { DbLocale } from '@karpan/shared';

type Item = { locale: DbLocale; question: string; answer: string };

export function CategoryFaqEditor({
  categoryId,
  initial,
}: {
  categoryId: string;
  initial: Item[];
}) {
  const router = useRouter();
  const [items, setItems] = React.useState<Item[]>(initial);
  const [pending, startTransition] = React.useTransition();
  const update = (i: number, patch: Partial<Item>) =>
    setItems((all) => all.map((it, j) => (j === i ? { ...it, ...patch } : it)));
  return (
    <div className="rounded border border-border bg-paper p-4">
      <div className="flex flex-col gap-2">
        {items.map((it, i) => (
          <div key={i} className="grid gap-2 md:grid-cols-[80px_1fr_2fr_auto]">
            <select
              value={it.locale}
              onChange={(e) => update(i, { locale: e.target.value as Item['locale'] })}
              className="h-10 rounded border border-border-strong bg-paper px-1 text-sm min-w-0 max-w-full"
              aria-label="Язык"
            >
              <option value="SK">SK</option>
              <option value="EN">EN</option>
              <option value="DE">DE</option>
              <option value="UK">UK</option>
            </select>
            <input
              value={it.question}
              onChange={(e) => update(i, { question: e.target.value })}
              placeholder="Вопрос"
              className="h-10 rounded border border-border-strong px-2 text-sm min-w-0 max-w-full"
              aria-label="Вопрос"
            />
            <textarea
              value={it.answer}
              onChange={(e) => update(i, { answer: e.target.value })}
              placeholder="Ответ"
              rows={2}
              className="rounded border border-border-strong px-2 py-1 text-sm min-w-0 max-w-full"
              aria-label="Ответ"
            />
            <button
              type="button"
              aria-label="Удалить"
              onClick={() => setItems((all) => all.filter((_, j) => j !== i))}
              className="rounded p-2 text-steel hover:text-error"
            >
              <Trash2 className="size-4" aria-hidden="true" strokeWidth={1.5} />
            </button>
          </div>
        ))}
      </div>
      <div className="mt-3 flex gap-2">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => setItems((all) => [...all, { locale: 'SK', question: '', answer: '' }])}
        >
          <Plus className="size-4" aria-hidden="true" strokeWidth={2} /> Добавить вопрос
        </Button>
        <Button
          size="sm"
          loading={pending}
          onClick={() =>
            startTransition(async () => {
              const clean = items.filter((i) => i.question.trim() && i.answer.trim());
              const r = await saveCategoryFaq({ categoryId, items: clean });
              toast(r.ok ? 'FAQ сохранено' : 'Не удалось сохранить.');
              if (r.ok) router.refresh();
            })
          }
        >
          Сохранить FAQ
        </Button>
      </div>
    </div>
  );
}
