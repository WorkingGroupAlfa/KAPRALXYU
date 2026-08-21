'use client';

import * as React from 'react';
import { ArrowLeft, ArrowRight, Phone } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import type { EnquiryStatus } from '@karpan/db';
import { assignLead, setLeadStatus } from '@/lib/admin/actions/leads';
import { fmt } from '@/lib/admin/format';
import { cn } from '@/lib/cn';

interface Lead {
  id: string;
  type: string;
  status: EnquiryStatus;
  name: string;
  phone: string;
  email: string | null;
  city: string | null;
  roomAreaM2: number | null;
  buildingType: string | null;
  preferredTimeWindow: string | null;
  message: string | null;
  sourceUrl: string | null;
  createdAt: string;
  assignedAdminId: string | null;
  assignedName: string | null;
}

const COLUMNS: Array<{ status: EnquiryStatus; label: string }> = [
  { status: 'NEW', label: 'Новые' },
  { status: 'CONTACTED', label: 'Связались' },
  { status: 'QUOTED', label: 'Отправлено предложение' },
  { status: 'WON', label: 'Выиграны' },
  { status: 'LOST', label: 'Потеряны' },
];
const TYPE_LABEL: Record<string, string> = {
  SIZING: 'Расчёт',
  QUOTE: 'Предложение / выезд',
  SERVICE: 'Сервис',
  CALLBACK: 'Обратный звонок',
};
const WINDOW_LABEL: Record<string, string> = {
  anytime: 'в любое время',
  morning: 'утром 8–10',
  midday: 'до обеда 10–13',
  afternoon: 'после обеда 13–17',
};

/** Kanban without drag-and-drop dependency: arrow buttons move a card between adjacent columns (keyboard-friendly). */
export function LeadsBoard({
  leads,
  admins,
  canEdit,
}: {
  leads: Lead[];
  admins: Array<{ id: string; displayName: string }>;
  canEdit: boolean;
}) {
  const router = useRouter();
  const [items, setItems] = React.useState(leads);
  React.useEffect(() => setItems(leads), [leads]);
  const [pending, startTransition] = React.useTransition();

  const move = (lead: Lead, dir: -1 | 1) => {
    const idx = COLUMNS.findIndex((c) => c.status === lead.status);
    const target = COLUMNS[idx + dir];
    if (!target) return;
    const previous = lead.status;
    setItems((all) => all.map((l) => (l.id === lead.id ? { ...l, status: target.status } : l)));
    startTransition(async () => {
      const r = await setLeadStatus({ id: lead.id, status: target.status });
      if (!r.ok) {
        setItems((all) => all.map((l) => (l.id === lead.id ? { ...l, status: previous } : l)));
        toast('Не удалось изменить статус.');
      } else router.refresh();
    });
  };

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
      {COLUMNS.map((col, ci) => {
        const cards = items.filter((l) => l.status === col.status);
        return (
          <section
            key={col.status}
            className="flex flex-col rounded border border-border bg-paper"
            aria-labelledby={`col-${col.status}`}
          >
            <h2
              id={`col-${col.status}`}
              className="flex items-center justify-between border-b border-border px-3 py-2 text-sm font-semibold"
            >
              {col.label}
              <span className="data rounded bg-surface px-1.5 text-xs text-steel">
                {cards.length}
              </span>
            </h2>
            <ul className="flex flex-col gap-2 p-2">
              {cards.map((l) => (
                <li
                  key={l.id}
                  className={cn(
                    'rounded border border-border p-3 text-sm',
                    pending && 'opacity-80',
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="eyebrow">{TYPE_LABEL[l.type] ?? l.type}</span>
                    <span className="text-xs text-steel">{fmt.dateTime(l.createdAt)}</span>
                  </div>
                  <p className="mt-1 font-semibold">{l.name}</p>
                  <a
                    href={`tel:${l.phone}`}
                    className="data inline-flex items-center gap-1 no-underline hover:underline"
                  >
                    <Phone className="size-3.5" aria-hidden="true" strokeWidth={1.5} />
                    {l.phone}
                  </a>
                  {l.email ? <p className="text-xs text-steel">{l.email}</p> : null}
                  <p className="mt-1 text-xs text-steel">
                    {[
                      l.city,
                      l.roomAreaM2 ? `${l.roomAreaM2} m²` : null,
                      l.buildingType,
                      l.preferredTimeWindow ? WINDOW_LABEL[l.preferredTimeWindow] : null,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                  {l.message ? (
                    <p className="mt-2 rounded bg-surface p-2 text-xs">{l.message}</p>
                  ) : null}
                  {canEdit ? (
                    <div className="mt-2 flex items-center gap-1">
                      <select
                        aria-label="Назначить сотрудника"
                        value={l.assignedAdminId ?? ''}
                        onChange={(e) => {
                          const v = e.target.value || null;
                          setItems((all) =>
                            all.map((x) => (x.id === l.id ? { ...x, assignedAdminId: v } : x)),
                          );
                          startTransition(async () => {
                            const r = await assignLead(l.id, v);
                            if (!r.ok) toast('Не удалось назначить.');
                          });
                        }}
                        className="h-8 flex-1 rounded border border-border-strong bg-paper px-1 text-xs min-w-0 max-w-full"
                      >
                        <option value="">— не назначено —</option>
                        {admins.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.displayName}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        aria-label="Переместить влево"
                        disabled={ci === 0}
                        onClick={() => move(l, -1)}
                        className="rounded border border-border-strong p-1 disabled:opacity-30 min-w-0 max-w-full"
                      >
                        <ArrowLeft className="size-4" aria-hidden="true" strokeWidth={1.5} />
                      </button>
                      <button
                        type="button"
                        aria-label="Переместить вправо"
                        disabled={ci === COLUMNS.length - 1}
                        onClick={() => move(l, 1)}
                        className="rounded border border-border-strong p-1 disabled:opacity-30 min-w-0 max-w-full"
                      >
                        <ArrowRight className="size-4" aria-hidden="true" strokeWidth={1.5} />
                      </button>
                    </div>
                  ) : l.assignedName ? (
                    <p className="mt-2 text-xs text-steel">Ответственный: {l.assignedName}</p>
                  ) : null}
                </li>
              ))}
              {cards.length === 0 ? (
                <li className="p-3 text-center text-xs text-steel">—</li>
              ) : null}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
