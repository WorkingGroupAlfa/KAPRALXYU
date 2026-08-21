'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import type { OrderStatus } from '@karpan/db';
import {
  changeOrderStatus,
  createShipment,
  markOrderPaid,
  previewOrderEmail,
  refundOrder,
  resendOrderEmail,
  saveInternalNote,
  scheduleInstallation,
} from '@/lib/admin/actions/orders';
import { ALLOWED_TRANSITIONS, ORDER_STATUS_LABEL } from '@/lib/admin/order-transitions';
import { fmt } from '@/lib/admin/format';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';

interface OrderLite {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  totalCents: number;
  paymentProvider: string | null;
  latestPaymentStatus: string | null;
  refundableCents: number;
  internalNote: string;
  installationScheduledAt: string | null;
  requiresInstallation: boolean;
  accessToken: string;
  locale: string;
  /** Issued invoice number (set once the order is paid), null before. */
  invoiceNumber: string | null;
}

/**
 * Right-hand action panel: status change (with e-mail preview before sending), mark paid (bank
 * transfer), shipment, refund, resend e-mail, printable proforma, internal note, installation date.
 * Reversible actions run immediately; refunds ask for a typed confirmation of the order number.
 */
export function OrderActions({
  order,
  permissions,
}: {
  order: OrderLite;
  permissions: { status: boolean; payments: boolean; notes: boolean };
}) {
  const router = useRouter();
  const [pending, startTransition] = React.useTransition();
  const next = ALLOWED_TRANSITIONS[order.status].filter((s) => s !== 'PAID' && s !== 'REFUNDED');
  const [status, setStatus] = React.useState<OrderStatus | ''>(next[0] ?? '');
  const [note, setNote] = React.useState(order.internalNote);
  const [preview, setPreview] = React.useState<{
    subject: string;
    html: string;
    onConfirm: () => void;
  } | null>(null);
  const [shipOpen, setShipOpen] = React.useState(false);
  const [ship, setShip] = React.useState({
    carrier: 'Packeta',
    trackingNumber: '',
    trackingUrl: '',
  });
  const [refundOpen, setRefundOpen] = React.useState(false);
  const [refund, setRefund] = React.useState({
    amount: (order.refundableCents / 100).toFixed(2),
    reason: '',
    confirm: '',
  });
  const [installAt, setInstallAt] = React.useState(
    order.installationScheduledAt ? order.installationScheduledAt.slice(0, 16) : '',
  );
  const thankYouPath =
    order.locale === 'EN'
      ? '/en/checkout/thank-you'
      : order.locale === 'DE'
        ? '/de/kasse/danke'
        : '/pokladna/dakujeme';

  const run = (fn: () => Promise<{ ok: boolean; message?: string }>, okMessage: string) =>
    startTransition(async () => {
      const r = await fn();
      toast(r.ok ? okMessage : (r.message ?? 'Действие не выполнено.'));
      if (r.ok) router.refresh();
    });

  const openPreview = (
    event: 'order_created' | 'payment_confirmed' | 'shipped',
    onConfirm: () => void,
  ) =>
    startTransition(async () => {
      const r = await previewOrderEmail(order.id, event);
      if (!r.ok) {
        toast(r.message ?? 'Предпросмотр недоступен.');
        return;
      }
      setPreview({ ...r.data, onConfirm });
    });

  return (
    <aside
      className="flex flex-col gap-4 xl:sticky xl:top-20 xl:self-start"
      aria-label="Действия с заказом"
    >
      {permissions.status && next.length ? (
        <section className="rounded border border-border bg-paper p-4">
          <h2 className="text-sm font-semibold">Изменить статус</h2>
          <div className="mt-2 flex gap-2">
            <Select
              value={status}
              onChange={(e) => setStatus(e.target.value as OrderStatus)}
              options={next.map((s) => ({ value: s, label: ORDER_STATUS_LABEL[s] }))}
              className="h-10 py-0"
            />
            <Button
              size="sm"
              disabled={!status}
              loading={pending}
              onClick={() => {
                if (status === 'SHIPPED') {
                  openPreview('shipped', () =>
                    run(
                      () =>
                        changeOrderStatus({
                          orderId: order.id,
                          status: 'SHIPPED',
                          sendEmail: true,
                        }),
                      'Статус изменён, письмо отправлено',
                    ),
                  );
                } else if (status && status !== 'REFUNDED') {
                  run(
                    () => changeOrderStatus({ orderId: order.id, status, sendEmail: false }),
                    `Статус: ${ORDER_STATUS_LABEL[status]}`,
                  );
                }
              }}
            >
              Применить
            </Button>
          </div>
          <p className="mt-2 text-xs text-steel">
            При статусе «Отправлен» перед отправкой показывается предпросмотр письма клиенту.
          </p>
        </section>
      ) : null}

      {permissions.payments && order.status === 'AWAITING_PAYMENT' ? (
        <section className="rounded border border-border bg-paper p-4">
          <h2 className="text-sm font-semibold">Оплата</h2>
          <p className="mt-1 text-xs text-steel">
            Перевод пришёл на счёт? Отметьте заказ как оплаченный — склад спишется, а клиент получит подтверждение.
          </p>
          <Button
            size="sm"
            className="mt-2"
            loading={pending}
            onClick={() => run(() => markOrderPaid(order.id), 'Отмечено как оплаченное')}
          >
            Отметить как оплаченный
          </Button>
        </section>
      ) : null}

      {permissions.status && ['PAID', 'PROCESSING', 'READY'].includes(order.status) ? (
        <section className="rounded border border-border bg-paper p-4">
          <h2 className="text-sm font-semibold">Отправление</h2>
          <Button size="sm" variant="secondary" className="mt-2" onClick={() => setShipOpen(true)}>
            Создать отправление
          </Button>
        </section>
      ) : null}

      {permissions.payments && order.refundableCents > 0 ? (
        <section className="rounded border border-border bg-paper p-4">
          <h2 className="text-sm font-semibold">Возврат средств</h2>
          <p className="mt-1 text-xs text-steel">
            Доступно к возврату {fmt.money(order.refundableCents)}. Платежи картой возвращаются через Stripe,
            перевод/наложенный платёж фиксируется как ручной возврат.
          </p>
          <Button size="sm" variant="danger" className="mt-2" onClick={() => setRefundOpen(true)}>
            Вернуть средства
          </Button>
        </section>
      ) : null}

      <section className="rounded border border-border bg-paper p-4">
        <h2 className="text-sm font-semibold">Документы и письма</h2>
        <div className="mt-2 flex flex-col gap-2 text-sm">
          {order.invoiceNumber ? (
            <a
              href={`/admin/objednavky/${order.id}/faktura`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold"
            >
              Счёт-фактура {order.invoiceNumber} (PDF)
            </a>
          ) : (
            <span className="text-steel">Счёт-фактура выставляется автоматически после оплаты.</span>
          )}
          <a
            href={`/admin/objednavky/${order.id}/proforma`}
            target="_blank"
            rel="noopener noreferrer"
          >
            Проформа (печать → PDF)
          </a>
          <a
            href={`${thankYouPath}/${order.orderNumber}?t=${order.accessToken}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            Клиентская страница заказа
          </a>
          {permissions.status ? (
            <>
              <button
                type="button"
                className="text-left hover:underline"
                onClick={() =>
                  openPreview('order_created', () =>
                    run(() => resendOrderEmail(order.id, 'order_created'), 'Письмо отправлено'),
                  )
                }
              >
                Отправить подтверждение заказа повторно
              </button>
              {order.latestPaymentStatus === 'PAID' ? (
                <button
                  type="button"
                  className="text-left hover:underline"
                  onClick={() =>
                    openPreview('payment_confirmed', () =>
                      run(() => resendOrderEmail(order.id, 'payment_confirmed'), 'Письмо отправлено'),
                    )
                  }
                >
                  Отправить подтверждение оплаты повторно
                </button>
              ) : null}
            </>
          ) : null}
        </div>
      </section>

      {order.requiresInstallation && permissions.status ? (
        <section className="rounded border border-border bg-paper p-4">
          <h2 className="text-sm font-semibold">Дата монтажа</h2>
          <div className="mt-2 flex gap-2">
            <Input
              type="datetime-local"
              value={installAt}
              onChange={(e) => setInstallAt(e.target.value)}
              className="h-10 data"
            />
            <Button
              size="sm"
              variant="secondary"
              onClick={() =>
                run(
                  () =>
                    scheduleInstallation({
                      orderId: order.id,
                      scheduledAt: installAt ? new Date(installAt).toISOString() : null,
                    }),
                  'Дата сохранена',
                )
              }
            >
              Сохранить
            </Button>
          </div>
        </section>
      ) : null}

      {permissions.notes ? (
        <section className="rounded border border-border bg-paper p-4">
          <h2 className="text-sm font-semibold">Внутренняя заметка</h2>
          <Textarea
            rows={4}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="mt-2"
          />
          <Button
            size="sm"
            variant="secondary"
            className="mt-2"
            onClick={() => run(() => saveInternalNote(order.id, note), 'Заметка сохранена')}
          >
            Сохранить заметку
          </Button>
        </section>
      ) : null}

      {/* E-mail preview */}
      <Dialog
        open={preview !== null}
        onOpenChange={(o) => !o && setPreview(null)}
        title="Предпросмотр письма"
        description={preview?.subject}
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setPreview(null)}>
              Отмена
            </Button>
            <Button
              onClick={() => {
                preview?.onConfirm();
                setPreview(null);
              }}
            >
              Отправить клиенту
            </Button>
          </>
        }
      >
        {preview ? (
          <iframe
            title="Предпросмотр письма"
            srcDoc={preview.html}
            className="h-[60vh] w-full rounded border border-border bg-paper"
            sandbox=""
          />
        ) : null}
      </Dialog>

      {/* Shipment */}
      <Dialog
        open={shipOpen}
        onOpenChange={setShipOpen}
        title="Создать отправление"
        description="Заказ перейдёт в статус «Отправлен»; клиент получит письмо с номером отслеживания (после предпросмотра)."
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setShipOpen(false)}>
              Отмена
            </Button>
            <Button
              disabled={ship.carrier.trim().length < 2}
              loading={pending}
              onClick={() => {
                setShipOpen(false);
                openPreview('shipped', () =>
                  run(
                    () =>
                      createShipment({
                        orderId: order.id,
                        carrier: ship.carrier,
                        trackingNumber: ship.trackingNumber || undefined,
                        trackingUrl: ship.trackingUrl || undefined,
                        sendEmail: true,
                      }),
                    'Отправление создано, письмо отправлено',
                  ),
                );
              }}
            >
              Перейти к предпросмотру письма
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-3">
          <Field label="Перевозчик" required>
            <Input
              value={ship.carrier}
              onChange={(e) => setShip({ ...ship, carrier: e.target.value })}
              data-autofocus
            />
          </Field>
          <Field label="Номер отслеживания">
            <Input
              data
              value={ship.trackingNumber}
              onChange={(e) => setShip({ ...ship, trackingNumber: e.target.value })}
            />
          </Field>
          <Field label="URL отслеживания">
            <Input
              value={ship.trackingUrl}
              onChange={(e) => setShip({ ...ship, trackingUrl: e.target.value })}
              placeholder="https://tracking.packeta.com/…"
            />
          </Field>
        </div>
      </Dialog>

      {/* Refund */}
      <Dialog
        open={refundOpen}
        onOpenChange={setRefundOpen}
        title="Вернуть средства"
        description="Необратимое действие. Для подтверждения введите номер заказа."
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setRefundOpen(false)}>
              Отмена
            </Button>
            <Button
              variant="danger"
              disabled={refund.confirm !== order.orderNumber}
              loading={pending}
              onClick={() => {
                setRefundOpen(false);
                run(
                  () =>
                    refundOrder({
                      orderId: order.id,
                      amountCents: Math.round(Number(refund.amount.replace(',', '.')) * 100),
                      reason: refund.reason || undefined,
                    }),
                  'Возврат зафиксирован',
                );
              }}
            >
              Вернуть
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-3">
          <Field label="Сумма (EUR)" required>
            <Input
              type="number"
              step="0.01"
              data
              value={refund.amount}
              onChange={(e) => setRefund({ ...refund, amount: e.target.value })}
              data-autofocus
            />
          </Field>
          <Field label="Причина" optionalLabel="необязательно">
            <Input
              value={refund.reason}
              onChange={(e) => setRefund({ ...refund, reason: e.target.value })}
            />
          </Field>
          <Field label={`Введите ${order.orderNumber}`} required>
            <Input
              data
              value={refund.confirm}
              onChange={(e) => setRefund({ ...refund, confirm: e.target.value })}
            />
          </Field>
        </div>
      </Dialog>
    </aside>
  );
}
