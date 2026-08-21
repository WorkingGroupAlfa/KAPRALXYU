import 'server-only';
import type { AppLocale } from '@karpan/shared';
import { prisma } from '@/lib/db';
import { MiniPdf } from '@/lib/pdf/mini-pdf';
import { getCompany } from '@/lib/settings';

/**
 * Invoice (daňový doklad) as PDF, built from the Invoice snapshot + order lines with the
 * dependency-free MiniPdf writer. Content follows § 74 zákona č. 222/2004 Z. z. o DPH: supplier and
 * customer identification, invoice number, issue date and date of supply, quantity and description,
 * unit price without VAT, tax base per rate, VAT rate and amount, total. Recycling fees are shown as
 * "of which" (they are part of the price). Generated on demand — nothing is stored on disk.
 */

const LOCALE_TAG: Record<AppLocale, string> = {
  sk: 'sk-SK',
  en: 'en-GB',
  de: 'de-DE',
  uk: 'uk-UA',
};

const T: Record<
  AppLocale,
  {
    invoice: string;
    proforma: string;
    number: string;
    supplier: string;
    customer: string;
    issued: string;
    supplied: string;
    due: string;
    order: string;
    payment: string;
    paid: string;
    item: string;
    qty: string;
    unitNet: string;
    vatRate: string;
    lineGross: string;
    base: string;
    vat: string;
    total: string;
    totalToPay: string;
    recycling: string;
    reverseCharge: string;
    shipping: string;
    paymentFee: string;
    discount: string;
    ico: string;
    dic: string;
    icDph: string;
    registry: string;
    thanks: string;
    fileName: (n: string) => string;
    methods: Record<string, string>;
  }
> = {
  sk: {
    invoice: 'Faktúra – daňový doklad',
    proforma: 'Zálohová faktúra',
    number: 'Číslo',
    supplier: 'Dodávateľ',
    customer: 'Odberateľ',
    issued: 'Dátum vystavenia',
    supplied: 'Dátum dodania',
    due: 'Splatnosť',
    order: 'Objednávka',
    payment: 'Spôsob platby',
    paid: 'Uhradené',
    item: 'Položka',
    qty: 'Množ.',
    unitNet: 'Cena/ks bez DPH',
    vatRate: 'DPH',
    lineGross: 'Spolu s DPH',
    base: 'Základ dane',
    vat: 'DPH',
    total: 'Spolu',
    totalToPay: 'Celkom k úhrade',
    recycling: 'z toho recyklačný poplatok (v cene)',
    reverseCharge:
      'Prenesenie daňovej povinnosti (§ 69 zákona o DPH) – dodanie je oslobodené od DPH.',
    shipping: 'Doprava',
    paymentFee: 'Poplatok za platbu',
    discount: 'Zľava',
    ico: 'IČO',
    dic: 'DIČ',
    icDph: 'IČ DPH',
    registry: 'Zápis',
    thanks: 'Ďakujeme za váš nákup.',
    fileName: (n) => `faktura-${n}.pdf`,
    methods: {
      stripe: 'Platba kartou online',
      comgate: 'Platba online',
      bank_transfer: 'Bankový prevod',
      cod: 'Dobierka',
    },
  },
  en: {
    invoice: 'Invoice – tax document',
    proforma: 'Proforma invoice',
    number: 'Number',
    supplier: 'Supplier',
    customer: 'Customer',
    issued: 'Issue date',
    supplied: 'Date of supply',
    due: 'Due date',
    order: 'Order',
    payment: 'Payment method',
    paid: 'Paid',
    item: 'Item',
    qty: 'Qty',
    unitNet: 'Unit price excl. VAT',
    vatRate: 'VAT',
    lineGross: 'Total incl. VAT',
    base: 'Tax base',
    vat: 'VAT',
    total: 'Total',
    totalToPay: 'Total due',
    recycling: 'of which recycling fee (included)',
    reverseCharge:
      'Reverse charge (Art. 196 VAT Directive) – VAT to be accounted for by the recipient.',
    shipping: 'Shipping',
    paymentFee: 'Payment fee',
    discount: 'Discount',
    ico: 'Company ID',
    dic: 'Tax ID',
    icDph: 'VAT ID',
    registry: 'Registration',
    thanks: 'Thank you for your purchase.',
    fileName: (n) => `invoice-${n}.pdf`,
    methods: {
      stripe: 'Card payment online',
      comgate: 'Online payment',
      bank_transfer: 'Bank transfer',
      cod: 'Cash on delivery',
    },
  },
  de: {
    invoice: 'Rechnung – Steuerbeleg',
    proforma: 'Proformarechnung',
    number: 'Nummer',
    supplier: 'Lieferant',
    customer: 'Kunde',
    issued: 'Rechnungsdatum',
    supplied: 'Lieferdatum',
    due: 'Fällig am',
    order: 'Bestellung',
    payment: 'Zahlungsart',
    paid: 'Bezahlt',
    item: 'Position',
    qty: 'Menge',
    unitNet: 'Einzelpreis netto',
    vatRate: 'MwSt.',
    lineGross: 'Gesamt brutto',
    base: 'Bemessungsgrundlage',
    vat: 'MwSt.',
    total: 'Gesamt',
    totalToPay: 'Gesamtbetrag',
    recycling: 'davon Recyclingbeitrag (im Preis enthalten)',
    reverseCharge: 'Steuerschuldnerschaft des Leistungsempfängers (Reverse Charge).',
    shipping: 'Versand',
    paymentFee: 'Zahlungsgebühr',
    discount: 'Rabatt',
    ico: 'Firmen-ID',
    dic: 'Steuernummer',
    icDph: 'USt-IdNr.',
    registry: 'Registereintrag',
    thanks: 'Vielen Dank für Ihren Einkauf.',
    fileName: (n) => `rechnung-${n}.pdf`,
    methods: {
      stripe: 'Kartenzahlung online',
      comgate: 'Online-Zahlung',
      bank_transfer: 'Überweisung',
      cod: 'Nachnahme',
    },
  },
  uk: {
    invoice: 'Рахунок-фактура — податковий документ',
    proforma: 'Рахунок-проформа',
    number: 'Номер',
    supplier: 'Постачальник',
    customer: 'Покупець',
    issued: 'Дата виставлення',
    supplied: 'Дата постачання',
    due: 'Термін оплати',
    order: 'Замовлення',
    payment: 'Спосіб оплати',
    paid: 'Оплачено',
    item: 'Позиція',
    qty: 'К-сть',
    unitNet: 'Ціна/шт. без ПДВ',
    vatRate: 'ПДВ',
    lineGross: 'Разом з ПДВ',
    base: 'База оподаткування',
    vat: 'ПДВ',
    total: 'Разом',
    totalToPay: 'Усього до сплати',
    recycling: 'з них утилізаційний збір (у ціні)',
    reverseCharge:
      'Зворотне нарахування ПДВ (ст. 196 Директиви про ПДВ) — податок сплачує отримувач.',
    shipping: 'Доставка',
    paymentFee: 'Комісія за оплату',
    discount: 'Знижка',
    ico: 'IČO',
    dic: 'DIČ',
    icDph: 'IČ DPH',
    registry: 'Реєстрація',
    thanks: 'Дякуємо за покупку.',
    fileName: (n) => `rakhunok-${n}.pdf`,
    methods: {
      stripe: 'Оплата карткою онлайн',
      comgate: 'Онлайн-оплата',
      bank_transfer: 'Банківський переказ',
      cod: 'Оплата при отриманні',
    },
  },
};

const COMBINING = /\p{M}/gu;
const ascii = (s: string) => s.normalize('NFD').replace(COMBINING, '');

export interface RenderedInvoice {
  bytes: ArrayBuffer;
  fileName: string;
  invoiceNumber: string;
}

/** Renders the final (non-proforma) invoice of an order; null when none has been issued yet. */
export async function renderInvoicePdf(orderId: string): Promise<RenderedInvoice | null> {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      items: { orderBy: { id: 'asc' } },
      billingAddress: true,
      shippingAddress: true,
      invoices: { where: { isProforma: false }, orderBy: { issuedAt: 'asc' }, take: 1 },
      payments: { orderBy: { createdAt: 'desc' }, take: 1 },
    },
  });
  const invoice = order?.invoices[0];
  if (!order || !invoice) return null;
  const locale = order.locale.toLowerCase() as AppLocale;
  const t = T[locale];
  const company = await getCompany();
  const fmtMoney = new Intl.NumberFormat(LOCALE_TAG[locale], {
    style: 'currency',
    currency: 'EUR',
  });
  const money = (c: number) => fmtMoney.format(c / 100);
  const fmtDate = new Intl.DateTimeFormat(LOCALE_TAG[locale], {
    day: 'numeric',
    month: 'numeric',
    year: 'numeric',
  });
  const date = (d: Date) => fmtDate.format(d);
  const pct = (bp: number) => `${(bp / 100).toLocaleString(LOCALE_TAG[locale])} %`;
  const billing = order.billingAddress ?? order.shippingAddress;

  const pdf = new MiniPdf({
    title: ascii(`${t.invoice} ${invoice.invoiceNumber}`),
    author: ascii(company.legalName),
    subject: ascii(`${t.order} ${order.orderNumber}`),
    lang: locale,
  });

  pdf.paragraph(company.brandName, { size: 18, bold: true, gap: 0 });
  pdf.paragraph(t.invoice, { size: 11, color: [0.36, 0.4, 0.45], gap: 2 });
  pdf.paragraph(`${t.number} ${invoice.invoiceNumber}`, { size: 14, bold: true, gap: 8 });
  pdf.rule();

  const supplierLines = [
    company.legalName,
    `${company.street}, ${company.postalCode} ${company.city}`,
    `${t.ico}: ${company.ico}`,
    `${t.dic}: ${company.dic}`,
    company.icDph ? `${t.icDph}: ${company.icDph}` : '',
    company.email,
    company.phone,
  ].filter(Boolean);
  const customerLines = [
    order.companyName || billing?.companyName || '',
    `${order.firstName ?? billing?.firstName ?? ''} ${order.lastName ?? billing?.lastName ?? ''}`.trim(),
    billing ? `${billing.street} ${billing.streetNo}` : '',
    billing ? `${billing.postalCode} ${billing.city}` : '',
    order.ico ? `${t.ico}: ${order.ico}` : '',
    order.dic ? `${t.dic}: ${order.dic}` : '',
    order.icDph ? `${t.icDph}: ${order.icDph}` : '',
    order.email,
  ].filter(Boolean);
  pdf.columns(t.supplier, t.customer, { bold: true, size: 9, color: [0.36, 0.4, 0.45], gap: 2 });
  pdf.columns(supplierLines.join('\n'), customerLines.join('\n'), { size: 10, gap: 10 });

  const supplied = order.paidAt ?? invoice.issuedAt;
  const meta: Array<[string, string]> = [
    [t.issued, date(invoice.issuedAt)],
    [t.supplied, date(supplied)],
    [t.order, order.orderNumber],
    [t.payment, t.methods[order.paymentProvider ?? ''] ?? order.paymentProvider ?? '—'],
  ];
  if (invoice.dueAt) meta.push([t.due, date(invoice.dueAt)]);
  if (order.paidAt) meta.push([t.paid, date(order.paidAt)]);
  for (const [k, v] of meta)
    pdf.row(
      [
        { text: k, width: 0.3, bold: true },
        { text: v, width: 0.7 },
      ],
      { size: 9.5, gap: 0 },
    );
  pdf.space(10);
  pdf.rule();

  // ---- lines ---------------------------------------------------------------------------------
  const W = { item: 0.46, qty: 0.08, unit: 0.18, vat: 0.1, gross: 0.18 };
  pdf.row(
    [
      { text: t.item, width: W.item, bold: true },
      { text: t.qty, width: W.qty, bold: true, align: 'right' },
      { text: t.unitNet, width: W.unit, bold: true, align: 'right' },
      { text: t.vatRate, width: W.vat, bold: true, align: 'right' },
      { text: t.lineGross, width: W.gross, bold: true, align: 'right' },
    ],
    { size: 9, rule: true, color: [0.36, 0.4, 0.45] },
  );
  const discountFactor =
    order.subtotalCents > 0 ? 1 - order.discountCents / order.subtotalCents : 1;
  for (const item of order.items) {
    const unitNet = Math.round((item.unitPriceCents * 10000) / (10000 + item.vatRateBp));
    pdf.row(
      [
        { text: `${item.productNameSnapshot}\n${item.skuSnapshot}`, width: W.item },
        { text: String(item.quantity), width: W.qty, align: 'right' },
        { text: money(unitNet), width: W.unit, align: 'right' },
        { text: pct(item.vatRateBp), width: W.vat, align: 'right' },
        {
          text: money(Math.round(item.lineTotalCents * discountFactor)),
          width: W.gross,
          align: 'right',
        },
      ],
      { size: 9.5, rule: true },
    );
  }
  const extras: Array<[string, number]> = [];
  if (order.discountCents > 0) extras.push([t.discount, -order.discountCents]);
  if (order.shippingCents > 0) extras.push([t.shipping, order.shippingCents]);
  if (order.paymentFeeCents > 0) extras.push([t.paymentFee, order.paymentFeeCents]);
  for (const [label, cents] of extras)
    pdf.row(
      [
        { text: label, width: W.item + W.qty + W.unit + W.vat },
        { text: money(cents), width: W.gross, align: 'right' },
      ],
      { size: 9.5, rule: true },
    );

  // ---- VAT summary ---------------------------------------------------------------------------
  pdf.space(8);
  const breakdown =
    (order.vatBreakdown as Array<{ vatRateBp: number; baseCents: number; vatCents: number }>) ?? [];
  pdf.row(
    [
      { text: t.vatRate, width: 0.4, bold: true },
      { text: t.base, width: 0.2, bold: true, align: 'right' },
      { text: t.vat, width: 0.2, bold: true, align: 'right' },
      { text: t.total, width: 0.2, bold: true, align: 'right' },
    ],
    { size: 9, rule: true, color: [0.36, 0.4, 0.45] },
  );
  for (const r of breakdown)
    pdf.row(
      [
        { text: pct(r.vatRateBp), width: 0.4 },
        { text: money(r.baseCents), width: 0.2, align: 'right' },
        { text: money(r.vatCents), width: 0.2, align: 'right' },
        { text: money(r.baseCents + r.vatCents), width: 0.2, align: 'right' },
      ],
      { size: 9.5, rule: true },
    );
  const recycling = order.items.reduce((s, i) => s + i.recyclingFeeCents * i.quantity, 0);
  if (recycling > 0)
    pdf.row(
      [
        { text: t.recycling, width: 0.8 },
        { text: money(recycling), width: 0.2, align: 'right' },
      ],
      { size: 9, color: [0.36, 0.4, 0.45] },
    );
  if (order.isReverseCharge) pdf.paragraph(t.reverseCharge, { size: 9, color: [0.36, 0.4, 0.45] });
  pdf.space(6);
  pdf.row(
    [
      { text: t.totalToPay, width: 0.6, bold: true },
      {
        text: money(invoice.totalCents || order.totalCents),
        width: 0.4,
        bold: true,
        align: 'right',
      },
    ],
    { size: 13, gap: 10 },
  );
  pdf.rule();
  pdf.paragraph(t.thanks, { size: 10, gap: 6 });
  pdf.paragraph(`${t.registry}: ${company.registry}`, { size: 8.5, color: [0.36, 0.4, 0.45] });

  return {
    bytes: pdf.toBuffer(invoice.issuedAt),
    fileName: t.fileName(invoice.invoiceNumber),
    invoiceNumber: invoice.invoiceNumber,
  };
}
