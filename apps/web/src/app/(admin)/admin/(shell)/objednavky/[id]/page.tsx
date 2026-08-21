import Link from 'next/link';
import { notFound } from 'next/navigation';
import { formatVatRate } from '@karpan/shared';
import { requireAdmin } from '@/lib/admin/session';
import { can } from '@/lib/admin/permissions';
import { getOrderDetail } from '@/lib/admin/queries/orders';
import { fmt } from '@/lib/admin/format';
import { ORDER_STATUS_LABEL } from '@/lib/admin/order-transitions';
import { Card, OrderStatusBadge, PageHeader } from '@/components/admin/ui';
import { OrderActions } from './order-actions';

export const dynamic = 'force-dynamic';

const INSTALL_LABEL: Record<string, string> = {
  OUR_INSTALLATION: 'Монтаж от нас',
  OWN_CERTIFIED_INSTALLER: 'Свой сертифицированный техник',
  CERTIFIED_BUSINESS: 'Сертифицированная компания (B2B)',
};
const PROVIDER_LABEL: Record<string, string> = {
  stripe: 'Stripe (карта / кошелёк)',
  bank_transfer: 'Банковский перевод',
  cod: 'Наложенный платёж',
  comgate: 'Comgate',
};

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await requireAdmin('orders.view');
  const { id } = await params;
  const order = await getOrderDetail(id);
  if (!order) notFound();
  const vat = order.vatBreakdown as Array<{
    vatRateBp: number;
    baseCents: number;
    vatCents: number;
  }>;
  const latestPayment = order.payments[order.payments.length - 1] ?? null;
  const bank = (
    latestPayment?.rawPayload as {
      instructions?: { iban?: string; variableSymbol?: string };
    } | null
  )?.instructions;

  return (
    <>
      <PageHeader
        eyebrow={`Заказ · ${fmt.dateTime(order.createdAt)}`}
        title={order.orderNumber}
        actions={
          <>
            <OrderStatusBadge status={order.status} />
            <Link href="/admin/objednavky" className="text-sm">
              ← Zoznam
            </Link>
          </>
        }
      />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px] [&>*]:min-w-0">
        <div className="flex min-w-0 flex-col gap-6">
          <Card title="Позиции">
            <div
              tabIndex={0}
              className="overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-frost"
            >
              <table className="w-full min-w-[30rem] text-sm">
                <thead className="text-left text-xs uppercase text-steel">
                  <tr>
                    <th className="py-1 pr-3">Позиция</th>
                    <th className="py-1 pr-3 text-right">Количество</th>
                    <th className="py-1 pr-3 text-right">Цена/шт.</th>
                    <th className="py-1 text-right">Итого</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {order.items.map((i) => (
                    <tr key={i.id}>
                      <td className="py-2 pr-3">
                        {i.productNameSnapshot}
                        <span className="data block text-xs text-steel">
                          {i.skuSnapshot}
                          {i.isService ? ' · услуга' : ''}
                          {i.configuration ? ` · ${JSON.stringify(i.configuration)}` : ''}
                        </span>
                      </td>
                      <td className="data py-2 pr-3 text-right">{i.quantity}</td>
                      <td className="data py-2 pr-3 text-right">{fmt.money(i.unitPriceCents)}</td>
                      <td className="data py-2 text-right">{fmt.money(i.lineTotalCents)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <dl className="mt-3 ml-auto flex max-w-xs flex-col gap-1 text-sm">
              {order.discountCents > 0 ? (
                <div className="flex justify-between">
                  <dt className="text-steel">
                    Скидка{order.couponCode ? ` (${order.couponCode})` : ''}
                  </dt>
                  <dd className="data">−{fmt.money(order.discountCents)}</dd>
                </div>
              ) : null}
              <div className="flex justify-between">
                <dt className="text-steel">Доставка</dt>
                <dd className="data">{fmt.money(order.shippingCents)}</dd>
              </div>
              {order.paymentFeeCents ? (
                <div className="flex justify-between">
                  <dt className="text-steel">Комиссия за оплату</dt>
                  <dd className="data">{fmt.money(order.paymentFeeCents)}</dd>
                </div>
              ) : null}
              {vat.map((v) => (
                <div key={v.vatRateBp} className="flex justify-between">
                  <dt className="text-steel">DPH {formatVatRate(v.vatRateBp)}</dt>
                  <dd className="data">{fmt.money(v.vatCents)}</dd>
                </div>
              ))}
              {order.isReverseCharge ? (
                <p className="text-xs text-steel">
                  Перенос налогового обязательства (reverse charge).
                </p>
              ) : null}
              <div className="flex justify-between border-t border-border pt-1 font-semibold">
                <dt>Итого с НДС</dt>
                <dd className="data">{fmt.money(order.totalCents)}</dd>
              </div>
            </dl>
          </Card>

          <div className="grid gap-6 md:grid-cols-2">
            <Card title="Клиент">
              <p className="font-semibold">
                {order.companyName ?? `${order.firstName ?? ''} ${order.lastName ?? ''}`}
              </p>
              {order.isBusiness ? (
                <p className="data text-xs text-steel">
                  IČO {order.ico ?? '—'} · DIČ {order.dic ?? '—'} · IČ DPH {order.icDph ?? '—'}
                </p>
              ) : null}
              <p className="mt-2 text-sm">
                <a href={`mailto:${order.email}`}>{order.email}</a>
                <br />
                <a href={`tel:${order.phone}`} className="data">
                  {order.phone}
                </a>
              </p>
              {order.shippingAddress ? (
                <address className="mt-3 text-sm not-italic">
                  <span className="text-xs uppercase text-steel">Доставка</span>
                  <br />
                  {order.shippingAddress.street} {order.shippingAddress.streetNo}
                  <br />
                  {order.shippingAddress.postalCode} {order.shippingAddress.city}
                  {order.pickupPointName ? (
                    <span className="block text-steel">{order.pickupPointName}</span>
                  ) : null}
                  {order.shippingAddress.note ? (
                    <span className="block text-steel">{order.shippingAddress.note}</span>
                  ) : null}
                </address>
              ) : null}
              {order.customerNote ? (
                <p className="mt-3 rounded bg-surface p-2 text-sm">
                  Заметка клиента: {order.customerNote}
                </p>
              ) : null}
              <p className="mt-3 text-xs text-steel">
                Доставка: {order.shippingMethodKey ?? '—'} · Язык: {order.locale}
              </p>
            </Card>
            <Card title="Монтаж и F-газы">
              {order.requiresInstallation ? (
                <>
                  <p className="font-semibold">
                    {order.installChoice ? INSTALL_LABEL[order.installChoice] : '—'}
                  </p>
                  {order.installerCertNumber ? (
                    <p className="data mt-1 text-sm">Сертификат: {order.installerCertNumber}</p>
                  ) : null}
                  <p className="mt-2 text-sm text-steel">
                    Дата монтажа:{' '}
                    {order.installationScheduledAt
                      ? fmt.dateTime(order.installationScheduledAt)
                      : 'не согласована'}
                  </p>
                </>
              ) : (
                <p className="text-sm text-steel">
                  В заказе нет оборудования, требующего сертифицированного монтажа.
                </p>
              )}
            </Card>
          </div>

          <Card title="Платежи">
            <div
              tabIndex={0}
              className="overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-frost"
            >
              <table className="w-full min-w-[30rem] text-sm">
                <thead className="text-left text-xs uppercase text-steel">
                  <tr>
                    <th className="py-1 pr-3">Provider</th>
                    <th className="py-1 pr-3">ID</th>
                    <th className="py-1 pr-3">Статус</th>
                    <th className="py-1 pr-3 text-right">Сумма</th>
                    <th className="py-1 text-right">Возвращено</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {order.payments.map((p) => (
                    <tr key={p.id}>
                      <td className="py-2 pr-3">{PROVIDER_LABEL[p.provider] ?? p.provider}</td>
                      <td className="data py-2 pr-3 text-xs">{p.providerPaymentId ?? '—'}</td>
                      <td className="py-2 pr-3">{p.status}</td>
                      <td className="data py-2 pr-3 text-right">{fmt.money(p.amountCents)}</td>
                      <td className="data py-2 text-right">
                        {p.refundedCents ? fmt.money(p.refundedCents) : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {bank?.iban ? (
              <p className="data mt-3 text-xs text-steel">
                Proforma: IBAN {bank.iban} · VS {bank.variableSymbol}
              </p>
            ) : null}
            {order.shipments.length ? (
              <div className="mt-4 border-t border-border pt-3 text-sm">
                <p className="text-xs uppercase text-steel">Отправления</p>
                {order.shipments.map((s) => (
                  <p key={s.id}>
                    {s.carrier}{' '}
                    {s.trackingNumber ? <span className="data">{s.trackingNumber}</span> : null}{' '}
                    {s.trackingUrl ? (
                      <a href={s.trackingUrl} target="_blank" rel="noopener noreferrer">
                        отследить
                      </a>
                    ) : null}{' '}
                    · {s.shippedAt ? fmt.dateTime(s.shippedAt) : ''}
                  </p>
                ))}
              </div>
            ) : null}
          </Card>

          <Card title="История статусов">
            <ol className="text-sm">
              {order.statusHistory.map((h) => (
                <li
                  key={h.id}
                  className="flex flex-wrap items-baseline gap-x-3 border-b border-border py-2 last:border-b-0"
                >
                  <span className="text-steel">{fmt.dateTime(h.createdAt)}</span>
                  <span>
                    {h.fromStatus ? `${ORDER_STATUS_LABEL[h.fromStatus]} → ` : ''}
                    <strong>{ORDER_STATUS_LABEL[h.toStatus]}</strong>
                  </span>
                  <span className="text-steel">{h.adminUser?.displayName ?? 'система'}</span>
                  {h.note ? <span className="text-steel">· {h.note}</span> : null}
                  {h.emailSent ? (
                    <span className="text-xs text-success">письмо отправлено</span>
                  ) : null}
                </li>
              ))}
            </ol>
          </Card>
        </div>

        <OrderActions
          order={{
            id: order.id,
            orderNumber: order.orderNumber,
            status: order.status,
            totalCents: order.totalCents,
            paymentProvider: order.paymentProvider,
            latestPaymentStatus: latestPayment?.status ?? null,
            refundableCents:
              latestPayment &&
              (latestPayment.status === 'PAID' || latestPayment.status === 'PARTIALLY_REFUNDED')
                ? latestPayment.amountCents - latestPayment.refundedCents
                : 0,
            internalNote: order.internalNote ?? '',
            installationScheduledAt: order.installationScheduledAt?.toISOString() ?? null,
            requiresInstallation: order.requiresInstallation,
            accessToken: order.accessToken,
            locale: order.locale,
            invoiceNumber: order.invoices.find((i) => !i.isProforma)?.invoiceNumber ?? null,
          }}
          permissions={{
            status: can(session.role, 'orders.status'),
            payments: can(session.role, 'orders.payments'),
            notes: can(session.role, 'orders.notes'),
          }}
        />
      </div>
    </>
  );
}
