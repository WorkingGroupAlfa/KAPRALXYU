import * as React from 'react';
import { notFound } from 'next/navigation';
import { formatVatRate } from '@karpan/shared';
import { requireAdmin } from '@/lib/admin/session';
import { getOrderDetail } from '@/lib/admin/queries/orders';
import { fmt } from '@/lib/admin/format';
import { getCompany } from '@/lib/settings';
import { PrintButton } from './print-button';

export const dynamic = 'force-dynamic';

/**
 * Printable proforma (unpaid) or invoice (paid) — A4 layout, browser "Print → Save as PDF".
 * A server-side PDF renderer needs a library outside the approved stack; the printable page
 * carries all legally required fields meanwhile.
 */
export default async function ProformaPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin('orders.view');
  const { id } = await params;
  const [order, company] = await Promise.all([getOrderDetail(id), getCompany()]);
  if (!order) notFound();
  const paid = order.paidAt !== null;
  const vat = order.vatBreakdown as Array<{
    vatRateBp: number;
    baseCents: number;
    vatCents: number;
  }>;
  const serviceRateBp = vat.reduce((m, v) => Math.max(m, v.vatRateBp), 0) || 2300;
  const recyclingCents = order.items.reduce((s, i) => s + i.recyclingFeeCents * i.quantity, 0);
  const payment = order.payments[order.payments.length - 1];
  const bank = (
    payment?.rawPayload as {
      instructions?: {
        iban?: string;
        bic?: string | null;
        variableSymbol?: string;
        dueAt?: string | null;
      };
    } | null
  )?.instructions;
  const invoiceNumber =
    order.invoices[0]?.invoiceNumber ??
    (paid ? `F${order.orderNumber.replace('-', '')}` : `PF${order.orderNumber.replace('-', '')}`);
  const bill = order.billingAddress;

  return (
    <div className="mx-auto max-w-[210mm] bg-paper p-8 text-[15px] print:p-0">
      <style>{`@media print { body { background: #fff; } aside, header, nav, .no-print { display: none !important; } main { padding: 0 !important; } }`}</style>
      <div className="no-print mb-4 flex justify-end">
        <PrintButton />
      </div>
      <header className="flex items-start justify-between border-b border-ink pb-4">
        <div>
          <p className="font-display text-2xl font-bold">{company.brandName}</p>
          <p className="text-sm">{company.legalName}</p>
          <p className="text-sm">
            {company.street}, {company.postalCode} {company.city}
          </p>
          <p className="data text-xs">
            IČO {company.ico} · DIČ {company.dic} · IČ DPH {company.icDph}
          </p>
          <p className="text-xs">{company.registry}</p>
        </div>
        <div className="text-right">
          <p className="eyebrow">
            {paid ? 'Счёт-фактура — налоговый документ' : 'Счёт на предоплату (проформа)'}
          </p>
          <p className="data text-xl font-semibold">{invoiceNumber}</p>
          <p className="text-sm">Заказ {order.orderNumber}</p>
          <p className="text-sm">
            Дата выставления: {fmt.date(paid ? (order.paidAt ?? order.createdAt) : order.createdAt)}
          </p>
          {paid ? (
            <p className="text-sm">Дата поставки: {fmt.date(order.paidAt ?? order.createdAt)}</p>
          ) : bank?.dueAt ? (
            <p className="text-sm">Срок оплаты: {fmt.date(bank.dueAt)}</p>
          ) : null}
        </div>
      </header>
      <section className="mt-6 grid gap-8 text-sm sm:grid-cols-2 print:grid-cols-2">
        <div>
          <p className="eyebrow">Получатель</p>
          <p className="font-semibold">
            {order.companyName ??
              `${bill?.firstName ?? order.firstName ?? ''} ${bill?.lastName ?? order.lastName ?? ''}`}
          </p>
          {bill ? (
            <p>
              {bill.street} {bill.streetNo}
              <br />
              {bill.postalCode} {bill.city}, {bill.countryCode}
            </p>
          ) : null}
          {order.isBusiness ? (
            <p className="data text-xs">
              IČO {order.ico ?? '—'} · DIČ {order.dic ?? '—'} · IČ DPH {order.icDph ?? '—'}
            </p>
          ) : null}
          <p>{order.email}</p>
        </div>
        <div>
          <p className="eyebrow">Оплата</p>
          <p>
            {order.paymentProvider === 'bank_transfer'
              ? 'Банковский перевод'
              : order.paymentProvider === 'cod'
                ? 'Наложенный платёж'
                : 'Оплата картой'}
          </p>
          {bank?.iban ? (
            <p className="data text-xs">
              IBAN {bank.iban}
              {bank.bic ? ` · BIC ${bank.bic}` : ''}
              <br />
              VS {bank.variableSymbol}
            </p>
          ) : null}
        </div>
      </section>
      <table className="mt-6 w-full text-sm">
        <thead className="border-b border-ink text-left text-xs uppercase">
          <tr>
            <th className="py-1">Позиция</th>
            <th className="py-1 text-right">Кол-во</th>
            <th className="py-1 text-right">Цена/шт. без НДС</th>
            <th className="py-1 text-right">НДС</th>
            <th className="py-1 text-right">Итого с НДС</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {order.items.map((i) => (
            <tr key={i.id}>
              <td className="py-1.5">
                {i.productNameSnapshot}
                <span className="data block text-xs text-steel">{i.skuSnapshot}</span>
              </td>
              <td className="data py-1.5 text-right">{i.quantity}</td>
              <td className="data py-1.5 text-right">
                {fmt.money(Math.round(i.unitPriceCents / (1 + i.vatRateBp / 10_000)))}
              </td>
              <td className="data py-1.5 text-right">{formatVatRate(i.vatRateBp)}</td>
              <td className="data py-1.5 text-right">{fmt.money(i.lineTotalCents)}</td>
            </tr>
          ))}
          {order.discountCents > 0 ? (
            <tr>
              <td className="py-1.5">Скидка{order.couponCode ? ` (${order.couponCode})` : ''}</td>
              <td />
              <td />
              <td />
              <td className="data py-1.5 text-right">−{fmt.money(order.discountCents)}</td>
            </tr>
          ) : null}
          {order.shippingCents ? (
            <tr>
              <td className="py-1.5">Доставка</td>
              <td />
              <td />
              <td className="data py-1.5 text-right">{formatVatRate(serviceRateBp)}</td>
              <td className="data py-1.5 text-right">{fmt.money(order.shippingCents)}</td>
            </tr>
          ) : null}
          {order.paymentFeeCents ? (
            <tr>
              <td className="py-1.5">Комиссия за оплату</td>
              <td />
              <td />
              <td className="data py-1.5 text-right">{formatVatRate(serviceRateBp)}</td>
              <td className="data py-1.5 text-right">{fmt.money(order.paymentFeeCents)}</td>
            </tr>
          ) : null}
        </tbody>
      </table>
      <table className="ml-auto mt-4 w-72 text-sm">
        <tbody>
          {vat.map((v) => (
            <React.Fragment key={v.vatRateBp}>
              <tr>
                <td className="py-0.5">База {formatVatRate(v.vatRateBp)}</td>
                <td className="data py-0.5 text-right">{fmt.money(v.baseCents)}</td>
              </tr>
              <tr>
                <td className="py-0.5">DPH {formatVatRate(v.vatRateBp)}</td>
                <td className="data py-0.5 text-right">{fmt.money(v.vatCents)}</td>
              </tr>
            </React.Fragment>
          ))}
          {recyclingCents ? (
            <tr>
              <td className="py-0.5 text-steel">в том числе утилизационный сбор (в цене)</td>
              <td className="data py-0.5 text-right text-steel">{fmt.money(recyclingCents)}</td>
            </tr>
          ) : null}
          <tr className="border-t border-ink font-semibold">
            <td className="py-1">Итого к оплате</td>
            <td className="data py-1 text-right">{fmt.money(order.totalCents)}</td>
          </tr>
        </tbody>
      </table>
      {order.isReverseCharge ? (
        <p className="mt-2 text-xs">
          Поставка освобождена от НДС — перенос налогового обязательства на получателя (§ 69 закона об НДС).
        </p>
      ) : null}
      <footer className="mt-8 border-t border-border pt-3 text-xs text-steel">
        {company.legalName} · {company.email} · {company.phone}.{' '}
        {paid
          ? ''
          : 'Счёт на предоплату не является налоговым документом; налоговый документ выставим после получения оплаты.'}
      </footer>
    </div>
  );
}
