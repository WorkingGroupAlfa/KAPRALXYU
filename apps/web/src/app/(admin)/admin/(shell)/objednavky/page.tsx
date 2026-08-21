import Link from 'next/link';
import { requireAdmin } from '@/lib/admin/session';
import { listOrders } from '@/lib/admin/queries/orders';
import { withParams, type RawParams } from '@/lib/admin/table';
import { fmt } from '@/lib/admin/format';
import { ORDER_STATUS_LABEL } from '@/lib/admin/order-transitions';
import { OrderStatusBadge, PageHeader, SortHeader, TablePagination } from '@/components/admin/ui';

export const dynamic = 'force-dynamic';

const METHOD_LABEL: Record<string, string> = {
  CARD: 'Карта',
  WALLET: 'Кошелёк',
  BANK_REDIRECT: 'Банковская кнопка',
  BANK_TRANSFER: 'Перевод',
  COD: 'Наложенный платёж',
};

export default async function OrdersPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  await requireAdmin('orders.view');
  const raw = await searchParams;
  const { rows, total, page, pageCount, state, filters } = await listOrders(raw);
  const href = (o: Record<string, string | number | undefined>) =>
    `/admin/objednavky${withParams(raw, o)}`;
  return (
    <>
      <PageHeader
        title="Заказы"
        description="Фильтры по статусу, дате и способу оплаты. В карточке — позиции, история, платежи и действия."
      />
      <form
        method="get"
        className="mb-4 grid gap-3 rounded border border-border bg-paper p-3 sm:grid-cols-2 md:grid-cols-3 md:items-end xl:grid-cols-[minmax(10rem,1fr)_repeat(5,auto)] [&>*]:min-w-0"
      >
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-xs text-steel">Поиск (номер, e-mail, имя, компания, телефон)</span>
          <input
            name="q"
            defaultValue={filters.q ?? ''}
            className="h-9 rounded border border-border-strong px-2 min-w-0 max-w-full"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-xs text-steel">Статус</span>
          <select
            name="status"
            defaultValue={filters.status ?? ''}
            className="h-9 rounded border border-border-strong bg-paper px-2 min-w-0 max-w-full"
          >
            <option value="">Все</option>
            {Object.entries(ORDER_STATUS_LABEL).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-xs text-steel">Оплата</span>
          <select
            name="method"
            defaultValue={filters.method ?? ''}
            className="h-9 rounded border border-border-strong bg-paper px-2 min-w-0 max-w-full"
          >
            <option value="">Все</option>
            {Object.entries(METHOD_LABEL).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-xs text-steel">С</span>
          <input
            type="date"
            name="from"
            defaultValue={filters.from ?? ''}
            className="data h-9 rounded border border-border-strong px-2 min-w-0 max-w-full"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-xs text-steel">По</span>
          <input
            type="date"
            name="to"
            defaultValue={filters.to ?? ''}
            className="data h-9 rounded border border-border-strong px-2 min-w-0 max-w-full"
          />
        </label>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="submit"
            className="h-9 rounded border border-ink bg-ink px-4 text-sm font-semibold text-paper"
          >
            Фильтровать
          </button>
          <Link href="/admin/objednavky" className="self-center text-sm">
            Отмена
          </Link>
        </div>
      </form>
      <div
        tabIndex={0}
        className="overflow-x-auto rounded border border-border bg-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-frost"
      >
        <table className="w-full min-w-[44rem] text-sm">
          <thead className="border-b border-border-strong text-left text-xs uppercase tracking-wide text-steel">
            <tr>
              <th className="px-3 py-2">Номер</th>
              <th className="px-3 py-2">
                <SortHeader
                  label="Создан"
                  field="createdAt"
                  current={state.sort}
                  buildHref={(f, d) => href({ sort: f, dir: d, page: undefined })}
                />
              </th>
              <th className="px-3 py-2">Клиент</th>
              <th className="px-3 py-2">Оплата</th>
              <th className="px-3 py-2">
                <SortHeader
                  label="Статус"
                  field="status"
                  current={state.sort}
                  buildHref={(f, d) => href({ sort: f, dir: d, page: undefined })}
                />
              </th>
              <th className="px-3 py-2 text-right">
                <SortHeader
                  label="Сумма"
                  field="totalCents"
                  current={state.sort}
                  buildHref={(f, d) => href({ sort: f, dir: d, page: undefined })}
                />
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((o) => (
              <tr key={o.id}>
                <td className="px-3 py-2">
                  <Link
                    href={`/admin/objednavky/${o.id}`}
                    className="data whitespace-nowrap font-semibold no-underline hover:underline"
                  >
                    {o.orderNumber}
                  </Link>
                  {o.requiresInstallation ? (
                    <span className="ml-2 rounded bg-surface px-1.5 text-xs text-steel">
                      монтаж
                    </span>
                  ) : null}
                </td>
                <td className="px-3 py-2 text-steel">{fmt.dateTime(o.createdAt)}</td>
                <td className="px-3 py-2">
                  <span className="block">{o.customerName || o.email}</span>
                  <span className="block text-xs text-steel">{o.email}</span>
                </td>
                <td className="px-3 py-2">
                  {o.paymentMethodKind ? METHOD_LABEL[o.paymentMethodKind] : '—'}
                  {o.paymentStatus ? (
                    <span className="block text-xs text-steel">{o.paymentStatus}</span>
                  ) : null}
                </td>
                <td className="px-3 py-2">
                  <OrderStatusBadge status={o.status} />
                </td>
                <td className="data px-3 py-2 text-right">{fmt.money(o.totalCents)}</td>
              </tr>
            ))}
            {rows.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-3 py-8 text-center text-steel">
                  Нет заказов, соответствующих фильтру.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
      <TablePagination
        page={page}
        pageCount={pageCount}
        total={total}
        buildHref={(p) => href({ page: p })}
      />
    </>
  );
}
