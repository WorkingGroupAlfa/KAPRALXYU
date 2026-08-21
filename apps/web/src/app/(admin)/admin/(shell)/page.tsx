import Link from 'next/link';
import { requireAdmin } from '@/lib/admin/session';
import { getDashboard } from '@/lib/admin/queries/dashboard';
import { fmt } from '@/lib/admin/format';
import { Card, OrderStatusBadge, PageHeader, StatTile } from '@/components/admin/ui';
import type { OrderStatus } from '@karpan/db';

export const dynamic = 'force-dynamic';

const LEAD_TYPE: Record<string, string> = {
  SIZING: 'Расчёт мощности',
  QUOTE: 'Коммерческое предложение',
  SERVICE: 'Сервис',
  CALLBACK: 'Обратный звонок',
};

export default async function DashboardPage() {
  await requireAdmin('dashboard.view');
  const d = await getDashboard();
  return (
    <>
      <PageHeader title="Обзор" description="Сегодня, последние 7 дней и то, что требует внимания." />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatTile
          label="Заказы за сегодня"
          value={fmt.int(d.todayOrders)}
          hint={fmt.money(d.todayRevenueCents)}
          href="/admin/objednavky"
        />
        <StatTile
          label="Выручка за 7 дней"
          value={fmt.money(d.weekRevenueCents)}
          hint={`оплаченных заказов: ${d.weekOrders}`}
          tone="frost"
        />
        <StatTile label="Средний чек (7 дней)" value={fmt.money(d.avgOrderCents)} />
        <StatTile
          label="Неоплаченные > 48 ч"
          value={fmt.int(d.unpaidOver48h.length)}
          tone={d.unpaidOver48h.length ? 'ember' : 'neutral'}
          href="/admin/objednavky?status=AWAITING_PAYMENT"
        />
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-2 [&>*]:min-w-0">
        <Card
          title="Последние заказы"
          actions={
            <Link href="/admin/objednavky" className="text-sm">
              Все
            </Link>
          }
        >
          {d.recentOrders.length === 0 ? (
            <p className="text-sm text-steel">Заказов пока нет.</p>
          ) : (
            <ul className="divide-y divide-border text-sm">
              {d.recentOrders.map((o) => (
                <li key={o.id} className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 py-2">
                  <Link
                    href={`/admin/objednavky/${o.id}`}
                    className="data whitespace-nowrap font-semibold no-underline hover:underline"
                  >
                    {o.orderNumber}
                  </Link>
                  <span className="min-w-0 flex-1 truncate text-steel">{o.email}</span>
                  <span className="ml-auto flex items-center gap-3">
                    <OrderStatusBadge status={o.status as OrderStatus} />
                    <span className="data w-24 text-right">{fmt.money(o.totalCents)}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card title="Неоплаченные заказы старше 48 часов">
          {d.unpaidOver48h.length === 0 ? (
            <p className="text-sm text-steel">
              Ничего не ждёт — все проформы оплачены или моложе 48 часов.
            </p>
          ) : (
            <ul className="divide-y divide-border text-sm">
              {d.unpaidOver48h.map((o) => (
                <li key={o.id} className="flex items-center gap-3 py-2">
                  <Link
                    href={`/admin/objednavky/${o.id}`}
                    className="data font-semibold no-underline hover:underline"
                  >
                    {o.orderNumber}
                  </Link>
                  <span className="truncate text-steel">{o.email}</span>
                  <span className="ml-auto data">{fmt.money(o.totalCents)}</span>
                  <span className="text-steel">{fmt.date(o.createdAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card
          title="Ниже точки дозаказа"
          actions={
            <Link href="/admin/sklad" className="text-sm">
              Склад
            </Link>
          }
        >
          {d.lowStock.length === 0 ? (
            <p className="text-sm text-steel">
              Все отслеживаемые позиции выше точки дозаказа.
            </p>
          ) : (
            <ul className="divide-y divide-border text-sm">
              {d.lowStock.map((r) => (
                <li key={r.variantId} className="flex items-center gap-3 py-2">
                  <span className="data text-steel">{r.sku}</span>
                  <span className="truncate">{r.name}</span>
                  <span className="ml-auto data">
                    <span className={r.onHand === 0 ? 'text-error' : 'text-warning'}>
                      {r.onHand}
                    </span>{' '}
                    / {r.reorderPoint}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card
          title="Новые запросы"
          actions={
            <Link href="/admin/leady" className="text-sm">
              Все
            </Link>
          }
        >
          {d.newLeads.length === 0 ? (
            <p className="text-sm text-steel">Новых запросов нет.</p>
          ) : (
            <ul className="divide-y divide-border text-sm">
              {d.newLeads.map((l) => (
                <li key={l.id} className="flex items-center gap-3 py-2">
                  <span className="eyebrow">{LEAD_TYPE[l.type] ?? l.type}</span>
                  <span className="truncate font-semibold">{l.name}</span>
                  <a href={`tel:${l.phone}`} className="data no-underline hover:underline">
                    {l.phone}
                  </a>
                  <span className="ml-auto text-steel">{l.city ?? ''}</span>
                  <span className="text-steel">{fmt.dateTime(l.createdAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
