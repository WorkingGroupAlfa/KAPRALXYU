import Link from 'next/link';
import type { Prisma } from '@karpan/db';
import { requireAdmin } from '@/lib/admin/session';
import { can } from '@/lib/admin/permissions';
import { prisma } from '@/lib/db';
import { fmt } from '@/lib/admin/format';
import { firstParam, parseTableState, withParams, type RawParams } from '@/lib/admin/table';
import { Card, PageHeader, TablePagination } from '@/components/admin/ui';
import { DataRequestRow, ExportTool } from './compliance-tools';

export const dynamic = 'force-dynamic';

const TABS = [
  { key: 'requests', label: 'Запросы субъектов данных' },
  { key: 'consents', label: 'Согласия на cookies' },
  { key: 'audit', label: 'Журнал аудита' },
] as const;
type Tab = (typeof TABS)[number]['key'];

export default async function CompliancePage({
  searchParams,
}: {
  searchParams: Promise<RawParams>;
}) {
  const session = await requireAdmin('compliance.view');
  const raw = await searchParams;
  const tab: Tab = (TABS.find((t) => t.key === firstParam(raw, 'tab'))?.key ?? 'requests') as Tab;
  const state = parseTableState(
    raw,
    ['createdAt'] as const,
    { field: 'createdAt', dir: 'desc' },
    50,
  );
  const skip = (state.page - 1) * state.pageSize;
  const editable = can(session.role, 'compliance.edit');

  return (
    <>
      <PageHeader
        title="Compliance"
        description="Запросы по GDPR, учёт согласий и аудит всех изменений в админке."
      />
      <nav className="mb-4 flex gap-1 border-b border-border" aria-label="Разделы">
        {TABS.map((t) => (
          <Link
            key={t.key}
            href={`/admin/compliance${withParams({}, { tab: t.key })}`}
            aria-current={t.key === tab ? 'page' : undefined}
            className="-mb-px border-b-2 border-transparent px-3 py-2 text-sm font-semibold no-underline hover:border-border-strong aria-[current=page]:border-ink"
          >
            {t.label}
          </Link>
        ))}
      </nav>
      {tab === 'requests' ? (
        <RequestsTab
          raw={raw}
          skip={skip}
          take={state.pageSize}
          page={state.page}
          editable={editable}
        />
      ) : null}
      {tab === 'consents' ? (
        <ConsentsTab raw={raw} skip={skip} take={state.pageSize} page={state.page} />
      ) : null}
      {tab === 'audit' ? (
        <AuditTab raw={raw} skip={skip} take={state.pageSize} page={state.page} />
      ) : null}
    </>
  );
}

async function RequestsTab({
  raw,
  skip,
  take,
  page,
  editable,
}: {
  raw: RawParams;
  skip: number;
  take: number;
  page: number;
  editable: boolean;
}) {
  const status = firstParam(raw, 'status');
  const where: Prisma.DataRequestWhereInput = status
    ? { status: status as Prisma.DataRequestWhereInput['status'] }
    : {};
  const [rows, total] = await Promise.all([
    prisma.dataRequest.findMany({
      where,
      orderBy: { requestedAt: 'desc' },
      skip,
      take,
      include: { handledByAdmin: { select: { displayName: true } } },
    }),
    prisma.dataRequest.count({ where }),
  ]);
  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_360px] [&>*]:min-w-0">
      <Card title="Запросы (доступ / удаление / исправление)">
        <form className="mb-3 flex gap-2 text-sm" method="get">
          <input type="hidden" name="tab" value="requests" />
          <select
            name="status"
            defaultValue={status ?? ''}
            className="h-9 rounded border border-border-strong bg-paper px-2 min-w-0 max-w-full"
            aria-label="Статус"
          >
            <option value="">Все статусы</option>
            <option value="OPEN">Открытые</option>
            <option value="IN_PROGRESS">В работе</option>
            <option value="COMPLETED">Выполненные</option>
            <option value="REJECTED">Отклонённые</option>
          </select>
          <button
            type="submit"
            className="h-9 rounded border border-border-strong px-3 font-semibold min-w-0 max-w-full"
          >
            Фильтровать
          </button>
        </form>
        {rows.length === 0 ? (
          <p className="text-sm text-steel">
            Запросов нет. Форма на сайте («Защита данных» → «Реализовать права») записывает их сюда.
          </p>
        ) : null}
        <div className="flex flex-col gap-2">
          {rows.map((r) => (
            <DataRequestRow
              key={r.id}
              row={{
                id: r.id,
                email: r.email,
                kind: r.kind,
                status: r.status,
                message: r.message,
                requestedAt: fmt.dateTime(r.requestedAt),
                completedAt: r.completedAt ? fmt.dateTime(r.completedAt) : null,
                handledBy: r.handledByAdmin?.displayName ?? null,
              }}
              editable={editable}
            />
          ))}
        </div>
        <TablePagination
          page={page}
          pageCount={Math.max(1, Math.ceil(total / take))}
          total={total}
          buildHref={(p) => `/admin/compliance${withParams(raw, { page: p })}`}
        />
      </Card>
      <Card title="Разовый экспорт / анонимизация">
        <ExportTool editable={editable} />
      </Card>
    </div>
  );
}

async function ConsentsTab({
  raw,
  skip,
  take,
  page,
}: {
  raw: RawParams;
  skip: number;
  take: number;
  page: number;
}) {
  const [rows, total, stats] = await Promise.all([
    prisma.consentLog.findMany({ orderBy: { createdAt: 'desc' }, skip, take }),
    prisma.consentLog.count(),
    prisma.consentLog.groupBy({
      by: ['policyVersion'],
      _count: { _all: true },
      orderBy: { policyVersion: 'desc' },
    }),
  ]);
  return (
    <Card title="Учёт согласий (анонимный ID + хеш IP, никогда сам адрес)">
      <p className="mb-3 text-sm text-steel">
        По версиям политики:{' '}
        {stats.map((s) => (
          <span key={s.policyVersion} className="data mr-3">
            {s.policyVersion}: {s._count._all}
          </span>
        ))}
        {stats.length === 0 ? '— записей пока нет (CMP включается на этапе 5).' : null}
      </p>
      <div
        tabIndex={0}
        className="overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-frost"
      >
        <table className="w-full min-w-[36rem] text-sm">
          <thead className="text-left text-xs uppercase text-steel">
            <tr>
              <th className="py-1 pr-3">Время</th>
              <th className="py-1 pr-3">Аноним. ID</th>
              <th className="py-1 pr-3">Категории</th>
              <th className="py-1 pr-3">Версия</th>
              <th className="py-1 pr-3">Отозвано</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="data whitespace-nowrap py-1 pr-3">{fmt.dateTime(r.createdAt)}</td>
                <td className="data py-1 pr-3">{r.anonId.slice(0, 12)}…</td>
                <td className="data py-1 pr-3">{JSON.stringify(r.categories)}</td>
                <td className="data py-1 pr-3">{r.policyVersion}</td>
                <td className="data py-1 pr-3">
                  {r.withdrawnAt ? fmt.dateTime(r.withdrawnAt) : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <TablePagination
        page={page}
        pageCount={Math.max(1, Math.ceil(total / take))}
        total={total}
        buildHref={(p) => `/admin/compliance${withParams(raw, { page: p })}`}
      />
    </Card>
  );
}

async function AuditTab({
  raw,
  skip,
  take,
  page,
}: {
  raw: RawParams;
  skip: number;
  take: number;
  page: number;
}) {
  const q = firstParam(raw, 'q');
  const entity = firstParam(raw, 'entity');
  const admin = firstParam(raw, 'admin');
  const where: Prisma.AuditLogWhereInput = {
    ...(entity ? { entityType: entity } : {}),
    ...(admin ? { adminUserId: admin } : {}),
    ...(q
      ? {
          OR: [
            { action: { contains: q, mode: 'insensitive' } },
            { entityId: { contains: q, mode: 'insensitive' } },
          ],
        }
      : {}),
  };
  const [rows, total, entities, admins] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take,
      include: { adminUser: { select: { displayName: true } } },
    }),
    prisma.auditLog.count({ where }),
    prisma.auditLog.findMany({
      distinct: ['entityType'],
      select: { entityType: true },
      orderBy: { entityType: 'asc' },
    }),
    prisma.adminUser.findMany({
      select: { id: true, displayName: true },
      orderBy: { displayName: 'asc' },
    }),
  ]);
  return (
    <Card title="Журнал аудита — каждое изменение в админке">
      <form className="mb-3 flex flex-wrap gap-2 text-sm" method="get">
        <input type="hidden" name="tab" value="audit" />
        <input
          name="q"
          defaultValue={q ?? ''}
          placeholder="Действие или ID сущности"
          aria-label="Поиск"
          className="h-9 w-64 rounded border border-border-strong bg-paper px-2 min-w-0 max-w-full"
        />
        <select
          name="entity"
          defaultValue={entity ?? ''}
          className="h-9 rounded border border-border-strong bg-paper px-2 min-w-0 max-w-full"
          aria-label="Сущность"
        >
          <option value="">Все сущности</option>
          {entities.map((e) => (
            <option key={e.entityType} value={e.entityType}>
              {e.entityType}
            </option>
          ))}
        </select>
        <select
          name="admin"
          defaultValue={admin ?? ''}
          className="h-9 rounded border border-border-strong bg-paper px-2 min-w-0 max-w-full"
          aria-label="Пользователь"
        >
          <option value="">Все пользователи</option>
          {admins.map((a) => (
            <option key={a.id} value={a.id}>
              {a.displayName}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="h-9 rounded border border-border-strong px-3 font-semibold min-w-0 max-w-full"
        >
          Фильтровать
        </button>
      </form>
      <div
        tabIndex={0}
        className="overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-frost"
      >
        <table className="w-full min-w-[36rem] text-sm">
          <thead className="text-left text-xs uppercase text-steel">
            <tr>
              <th className="py-1 pr-3">Время</th>
              <th className="py-1 pr-3">Кто</th>
              <th className="py-1 pr-3">Действие</th>
              <th className="py-1 pr-3">Сущность</th>
              <th className="py-1 pr-3">Изменение</th>
              <th className="py-1">IP</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border align-top">
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="data whitespace-nowrap py-1 pr-3">{fmt.dateTime(r.createdAt)}</td>
                <td className="py-1 pr-3">{r.adminUser?.displayName ?? '—'}</td>
                <td className="data py-1 pr-3">{r.action}</td>
                <td className="data py-1 pr-3">
                  {r.entityType} <span className="text-steel">{r.entityId.slice(0, 16)}</span>
                </td>
                <td className="py-1 pr-3">
                  {r.diff ? (
                    <details>
                      <summary className="cursor-pointer text-xs text-steel">показать</summary>
                      <pre className="data mt-1 max-w-xl overflow-x-auto whitespace-pre-wrap text-xs">
                        {JSON.stringify(r.diff, null, 1)}
                      </pre>
                    </details>
                  ) : (
                    '—'
                  )}
                </td>
                <td className="data py-1 text-steel">{r.ip ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <TablePagination
        page={page}
        pageCount={Math.max(1, Math.ceil(total / take))}
        total={total}
        buildHref={(p) => `/admin/compliance${withParams(raw, { page: p })}`}
      />
    </Card>
  );
}
