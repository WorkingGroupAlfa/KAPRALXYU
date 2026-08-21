'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import {
  anonymisePersonalData,
  exportPersonalData,
  setDataRequestStatus,
} from '@/lib/admin/actions/compliance';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const KIND_LABEL: Record<string, string> = {
  ACCESS: 'Доступ к данным',
  ERASURE: 'Удаление',
  RECTIFICATION: 'Исправление',
};
const STATUS_LABEL: Record<string, string> = {
  OPEN: 'Открыта',
  IN_PROGRESS: 'В работе',
  COMPLETED: 'Выполнена',
  REJECTED: 'Отклонена',
};

/** Triggers a JSON download in the browser (admin only; the export itself is audited server-side). */
function downloadJson(name: string, data: unknown) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

interface RequestRow {
  id: string;
  email: string;
  kind: string;
  status: string;
  message: string | null;
  requestedAt: string;
  completedAt: string | null;
  handledBy: string | null;
}

export function DataRequestRow({ row, editable }: { row: RequestRow; editable: boolean }) {
  const router = useRouter();
  const [pending, startTransition] = React.useTransition();
  const [confirm, setConfirm] = React.useState('');

  const doExport = () =>
    startTransition(async () => {
      const r = await exportPersonalData(row.email);
      if (r.ok) downloadJson(`karpan-export-${row.email}.json`, r.data);
      else toast('Не удалось выполнить экспорт.');
    });
  const doStatus = (status: 'IN_PROGRESS' | 'COMPLETED' | 'REJECTED') =>
    startTransition(async () => {
      const r = await setDataRequestStatus(row.id, status);
      toast(r.ok ? 'Статус сохранён' : 'Не удалось сохранить изменение.');
      router.refresh();
    });
  const doAnonymise = () =>
    startTransition(async () => {
      const r = await anonymisePersonalData(row.email, row.id);
      if (r.ok) toast(`Анонимизировано: заказов — ${r.data.orders}, запросов — ${r.data.enquiries}.`);
      else toast('Не удалось выполнить анонимизацию.');
      setConfirm('');
      router.refresh();
    });

  const open = row.status !== 'COMPLETED' && row.status !== 'REJECTED';

  return (
    <div className="rounded border border-border p-3 text-sm">
      <div className="flex flex-wrap items-center gap-2">
        <span className="data break-token font-semibold">{row.email}</span>
        <span className="rounded bg-surface px-1.5 py-0.5 text-xs">
          {KIND_LABEL[row.kind] ?? row.kind}
        </span>
        <span className="text-xs text-steel">
          {STATUS_LABEL[row.status] ?? row.status} · {row.requestedAt}
          {row.completedAt ? ` → ${row.completedAt}` : ''}
          {row.handledBy ? ` · ${row.handledBy}` : ''}
        </span>
      </div>
      {row.message ? <p className="mt-1 text-steel">{row.message}</p> : null}
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <Button type="button" size="sm" variant="secondary" onClick={doExport} loading={pending}>
          Export JSON
        </Button>
        {editable && open ? (
          <>
            {row.status === 'OPEN' ? (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => doStatus('IN_PROGRESS')}
                loading={pending}
              >
                Взять в работу
              </Button>
            ) : null}
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => doStatus('COMPLETED')}
              loading={pending}
            >
              Отметить выполненной
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => doStatus('REJECTED')}
              loading={pending}
            >
              Отклонить
            </Button>
            {row.kind === 'ERASURE' ? (
              <span className="flex items-center gap-2">
                <Input
                  className="h-9 w-64"
                  data
                  placeholder={`Введите ${row.email}`}
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  aria-label="Подтверждение по e-mail"
                />
                <Button
                  type="button"
                  size="sm"
                  variant="danger"
                  disabled={confirm.trim().toLowerCase() !== row.email.toLowerCase()}
                  onClick={doAnonymise}
                  loading={pending}
                >
                  Анонимизировать (необратимо)
                </Button>
              </span>
            ) : null}
          </>
        ) : null}
      </div>
    </div>
  );
}

export function ExportTool({ editable }: { editable: boolean }) {
  const [email, setEmail] = React.useState('');
  const [confirm, setConfirm] = React.useState('');
  const [pending, startTransition] = React.useTransition();
  const router = useRouter();
  return (
    <div className="flex flex-col gap-2 text-sm">
      <p className="text-steel">
        Поиск данных по e-mail (заказы, запросы, клиентский аккаунт). Каждый экспорт записывается в журнал аудита.
      </p>
      <Input
        type="email"
        data
        placeholder="zakaznik@example.sk"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        aria-label="E-mail субъекта данных"
      />
      <Button
        type="button"
        size="sm"
        variant="secondary"
        disabled={!email}
        loading={pending}
        onClick={() =>
          startTransition(async () => {
            const r = await exportPersonalData(email);
            if (r.ok) downloadJson(`karpan-export-${email}.json`, r.data);
            else toast('Некорректный e-mail.');
          })
        }
      >
        Скачать экспорт JSON
      </Button>
      {editable ? (
        <>
          <hr className="border-border" />
          <p className="text-steel">
            Анонимизация без письменного запроса (напр. по телефону). Заказы остаются в бухгалтерии без идентификаторов, запросы и аккаунт удаляются.
          </p>
          <Input
            data
            placeholder="Повторите e-mail для подтверждения"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            aria-label="Подтверждение"
          />
          <Button
            type="button"
            size="sm"
            variant="danger"
            disabled={!email || confirm.trim().toLowerCase() !== email.trim().toLowerCase()}
            loading={pending}
            onClick={() =>
              startTransition(async () => {
                const r = await anonymisePersonalData(email, null);
                if (r.ok)
                  toast(`Анонимизировано: заказов — ${r.data.orders}, запросов — ${r.data.enquiries}.`);
                else toast('Не удалось выполнить анонимизацию.');
                setConfirm('');
                router.refresh();
              })
            }
          >
            Анонимизировать (необратимо)
          </Button>
        </>
      ) : null}
    </div>
  );
}
