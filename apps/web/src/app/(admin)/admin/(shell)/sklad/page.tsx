import { requireAdmin } from '@/lib/admin/session';
import { prisma } from '@/lib/db';
import { firstParam, type RawParams } from '@/lib/admin/table';
import { fmt } from '@/lib/admin/format';
import { PageHeader } from '@/components/admin/ui';
import { StockEditor } from './stock-editor';

export const dynamic = 'force-dynamic';

/**
 * Quick stock screen: type or scan a SKU/EAN, adjust the quantity, Enter saves. Built for the
 * warehouse: big inputs, phone-friendly, movement history under the result.
 */
export default async function StockPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  await requireAdmin('stock.edit');
  const raw = await searchParams;
  const q = firstParam(raw, 'q')?.trim() ?? '';
  const variants = q
    ? await prisma.productVariant.findMany({
        where: {
          OR: [
            { sku: { contains: q, mode: 'insensitive' } },
            { barcode: q },
            { product: { translations: { some: { name: { contains: q, mode: 'insensitive' } } } } },
          ],
        },
        include: {
          inventory: true,
          product: { include: { translations: { where: { locale: 'SK' } } } },
          optionValues: true,
        },
        take: 20,
        orderBy: { sku: 'asc' },
      })
    : [];
  const movements =
    variants.length === 1 && variants[0]
      ? await prisma.inventoryMovement.findMany({
          where: { variantId: variants[0].id },
          orderBy: { createdAt: 'desc' },
          take: 30,
          include: {
            adminUser: { select: { displayName: true } },
            order: { select: { orderNumber: true } },
          },
        })
      : [];
  const recent = await prisma.inventoryMovement.findMany({
    orderBy: { createdAt: 'desc' },
    take: 15,
    include: {
      variant: { select: { sku: true } },
      adminUser: { select: { displayName: true } },
      order: { select: { orderNumber: true } },
    },
  });

  return (
    <>
      <PageHeader
        title="Склад"
        description="Введите или отсканируйте SKU / EAN, измените количество и нажмите Enter. Каждое изменение записывается в историю движений."
      />
      <StockEditor
        query={q}
        variants={variants.map((v) => ({
          id: v.id,
          sku: v.sku,
          name: `${v.product.translations[0]?.name ?? v.product.sku}${v.optionValues.length ? ` — ${v.optionValues.map((o) => o.valueSk).join(', ')}` : ''}`,
          onHand: v.inventory?.quantityOnHand ?? 0,
          reserved: v.inventory?.quantityReserved ?? 0,
          reorderPoint: v.inventory?.reorderPoint ?? 0,
          leadTimeDays: v.inventory?.leadTimeDays ?? 2,
          isService: v.product.type === 'SERVICE',
        }))}
      />
      {movements.length ? (
        <section
          className="mt-6 rounded border border-border bg-paper p-4"
          aria-label="История движений"
        >
          <h2 className="text-base font-semibold">История движений — {variants[0]?.sku}</h2>
          <MovementTable
            rows={movements.map((m) => ({
              id: m.id,
              at: m.createdAt,
              sku: variants[0]?.sku ?? '',
              delta: m.delta,
              reason: m.reason,
              who:
                m.adminUser?.displayName ??
                (m.order ? `заказ ${m.order.orderNumber}` : 'система'),
              note: m.note,
            }))}
          />
        </section>
      ) : null}
      <section
        className="mt-6 rounded border border-border bg-paper p-4"
        aria-label="Последние движения"
      >
        <h2 className="text-base font-semibold">Последние движения на складе</h2>
        <MovementTable
          rows={recent.map((m) => ({
            id: m.id,
            at: m.createdAt,
            sku: m.variant.sku,
            delta: m.delta,
            reason: m.reason,
            who:
              m.adminUser?.displayName ??
              (m.order ? `заказ ${m.order.orderNumber}` : 'система'),
            note: m.note,
          }))}
        />
      </section>
    </>
  );
}

const REASON: Record<string, string> = {
  SALE: 'Продажа',
  RETURN: 'Возврат',
  MANUAL: 'Ручная корректировка',
  RECEIPT: 'Приход',
  CORRECTION: 'Инвентаризация',
};

function MovementTable({
  rows,
}: {
  rows: Array<{
    id: string;
    at: Date;
    sku: string;
    delta: number;
    reason: string;
    who: string;
    note: string | null;
  }>;
}) {
  if (rows.length === 0) return <p className="mt-2 text-sm text-steel">Движений пока нет.</p>;
  return (
    <div
      tabIndex={0}
      className="mt-2 overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-frost"
    >
      <table className="w-full min-w-[30rem] text-sm">
        <thead className="text-left text-xs uppercase text-steel">
          <tr>
            <th className="py-1 pr-3">Когда</th>
            <th className="py-1 pr-3">SKU</th>
            <th className="py-1 pr-3 text-right">Изменение</th>
            <th className="py-1 pr-3">Причина</th>
            <th className="py-1 pr-3">Кто</th>
            <th className="py-1">Заметка</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((r) => (
            <tr key={r.id}>
              <td className="py-1.5 pr-3 text-steel">{fmt.dateTime(r.at)}</td>
              <td className="data py-1.5 pr-3">{r.sku}</td>
              <td
                className={`data py-1.5 pr-3 text-right ${r.delta < 0 ? 'text-error' : 'text-success'}`}
              >
                {r.delta > 0 ? `+${r.delta}` : r.delta}
              </td>
              <td className="py-1.5 pr-3">{REASON[r.reason] ?? r.reason}</td>
              <td className="py-1.5 pr-3">{r.who}</td>
              <td className="py-1.5 text-steel">{r.note ?? ''}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
