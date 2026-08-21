'use client';

import * as React from 'react';
import { Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { deleteRedirect, saveRedirect } from '@/lib/admin/actions/content';
import { Button } from '@/components/ui/button';

interface Row {
  id: string;
  fromPath: string;
  toPath: string;
  statusCode: 301 | 302;
  isActive: boolean;
  hits: number;
  createdAt: string;
}

export function RedirectsEditor({ rows }: { rows: Row[] }) {
  const router = useRouter();
  const [draft, setDraft] = React.useState({
    fromPath: '',
    toPath: '',
    statusCode: 301 as 301 | 302,
  });
  const [pending, startTransition] = React.useTransition();
  const submit = () =>
    startTransition(async () => {
      const r = await saveRedirect({ ...draft, isActive: true });
      toast(r.ok ? 'Редирект сохранён' : (r.message ?? 'Не удалось сохранить.'));
      if (r.ok) {
        setDraft({ fromPath: '', toPath: '', statusCode: 301 });
        router.refresh();
      }
    });
  return (
    <div className="flex flex-col gap-4">
      <form
        className="grid gap-2 rounded border border-border bg-paper p-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_120px_auto] md:items-end [&>*]:min-w-0"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-xs text-steel">Источник (старый путь)</span>
          <input
            value={draft.fromPath}
            onChange={(e) => setDraft({ ...draft, fromPath: e.target.value })}
            placeholder="/stara-url"
            className="data h-10 rounded border border-border-strong px-2 min-w-0 max-w-full"
            required
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-xs text-steel">Цель</span>
          <input
            value={draft.toPath}
            onChange={(e) => setDraft({ ...draft, toPath: e.target.value })}
            placeholder="/klimatizacie/nastenne"
            className="data h-10 rounded border border-border-strong px-2 min-w-0 max-w-full"
            required
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-xs text-steel">Код</span>
          <select
            value={draft.statusCode}
            onChange={(e) =>
              setDraft({ ...draft, statusCode: Number(e.target.value) as 301 | 302 })
            }
            className="h-10 rounded border border-border-strong bg-paper px-2 min-w-0 max-w-full"
          >
            <option value={301}>301</option>
            <option value={302}>302</option>
          </select>
        </label>
        <Button type="submit" loading={pending}>
          Добавить
        </Button>
      </form>
      <div
        tabIndex={0}
        className="overflow-x-auto rounded border border-border bg-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-frost"
      >
        <table className="w-full min-w-[28rem] text-sm">
          <thead className="border-b border-border-strong text-left text-xs uppercase text-steel">
            <tr>
              <th className="px-3 py-2">Источник</th>
              <th className="px-3 py-2">Цель</th>
              <th className="px-3 py-2">Код</th>
              <th className="px-3 py-2">Активен</th>
              <th className="px-3 py-2 text-right">Использован</th>
              <th className="px-3 py-2">Создан</th>
              <th />
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="data px-3 py-2">{r.fromPath}</td>
                <td className="data px-3 py-2">{r.toPath}</td>
                <td className="data px-3 py-2">{r.statusCode}</td>
                <td className="px-3 py-2">
                  <input
                    type="checkbox"
                    checked={r.isActive}
                    aria-label="Активен"
                    onChange={(e) =>
                      startTransition(async () => {
                        await saveRedirect({
                          id: r.id,
                          fromPath: r.fromPath,
                          toPath: r.toPath,
                          statusCode: r.statusCode,
                          isActive: e.target.checked,
                        });
                        router.refresh();
                      })
                    }
                    className="size-5 shrink-0 accent-frost"
                  />
                </td>
                <td className="data px-3 py-2 text-right">{r.hits}</td>
                <td className="px-3 py-2 text-steel">{r.createdAt}</td>
                <td className="px-3 py-2">
                  <button
                    type="button"
                    aria-label="Удалить"
                    onClick={() =>
                      startTransition(async () => {
                        await deleteRedirect(r.id);
                        router.refresh();
                      })
                    }
                    className="rounded p-1 text-steel hover:text-error"
                  >
                    <Trash2 className="size-4" aria-hidden="true" strokeWidth={1.5} />
                  </button>
                </td>
              </tr>
            ))}
            {rows.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-3 py-6 text-center text-steel">
                  Редиректов нет.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
