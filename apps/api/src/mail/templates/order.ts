import { formatMoney, formatVatRate, LOCALE_TAGS, type AppLocale } from '@karpan/shared';
import { MAIL, type MailLocale } from './strings.js';

/**
 * Renders order e-mails (HTML + plaintext) from a neutral order view. Inline styles only,
 * table layout for mail clients, palette and type roles from the design tokens.
 */

export interface OrderMailView {
  orderNumber: string;
  locale: MailLocale;
  customerName: string;
  email: string;
  paymentProvider: 'stripe' | 'bank_transfer' | 'cod' | 'comgate' | string;
  totalCents: number;
  discountCents: number;
  couponCode: string | null;
  shippingCents: number;
  paymentFeeCents: number;
  vatBreakdown: Array<{ vatRateBp: number; baseCents: number; vatCents: number }>;
  items: Array<{
    name: string;
    sku: string;
    quantity: number;
    unitPriceCents: number;
    lineTotalCents: number;
  }>;
  /** Informational: recycling fees already contained in the item prices. */
  recyclingFeesCents: number;
  address: {
    companyName: string | null;
    firstName: string | null;
    lastName: string | null;
    street: string;
    streetNo: string;
    city: string;
    postalCode: string;
    pickupPointName?: string | null;
  } | null;
  installChoice: 'OUR_INSTALLATION' | 'OWN_CERTIFIED_INSTALLER' | 'CERTIFIED_BUSINESS' | null;
  installerCertNumber: string | null;
  bank: {
    iban: string;
    bic: string | null;
    accountHolder: string | null;
    variableSymbol: string;
    dueAt: string | null;
    payBySquare: string | null;
    qrSvg: string | null;
  } | null;
  tracking?: { carrier: string; number: string | null; url: string | null } | null;
  orderUrl: string;
  /** Issued invoice (after payment) — number + customer download link (token-protected). */
  invoice: { number: string; url: string } | null;
  legal: {
    termsUrl: string;
    withdrawalUrl: string;
    termsPdfUrl: string;
    withdrawalFormPdfUrl: string;
  };
  company: { name: string; phone: string; email: string; address: string };
}

export type OrderMailKind = 'order_created' | 'payment_confirmed' | 'shipped';

export interface RenderedMail {
  subject: string;
  html: string;
  text: string;
}

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function renderOrderMail(kind: OrderMailKind, v: OrderMailView): RenderedMail {
  const s = MAIL[v.locale];
  const locale = v.locale as AppLocale;
  const money = (c: number) => formatMoney(c, locale);
  const date = (iso: string) =>
    new Intl.DateTimeFormat(LOCALE_TAGS[locale], {
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
    }).format(new Date(iso));

  const head =
    kind === 'order_created'
      ? s.orderCreated
      : kind === 'payment_confirmed'
        ? s.paymentConfirmed
        : s.shipped;
  const subject = head.subject(v.orderNumber);
  const next =
    kind === 'order_created'
      ? v.paymentProvider === 'bank_transfer'
        ? s.orderCreated.nextBank
        : v.paymentProvider === 'cod'
          ? s.orderCreated.nextCod
          : s.orderCreated.nextOnline
      : null;

  // ---- text ----------------------------------------------------------------------------------
  const textLines: string[] = [];
  textLines.push(s.greeting(v.customerName), '', head.title, head.body);
  if (next) textLines.push(next);
  if (kind === 'shipped' && v.tracking)
    textLines.push(
      '',
      `${s.shipped.tracking}: ${v.tracking.carrier} ${v.tracking.number ?? ''} ${v.tracking.url ?? ''}`.trim(),
    );
  if (kind === 'order_created' && v.paymentProvider === 'bank_transfer' && v.bank) {
    textLines.push(
      '',
      s.bank.title,
      `${s.bank.amount}: ${money(v.totalCents)}`,
      `${s.bank.iban}: ${v.bank.iban}`,
    );
    if (v.bank.bic) textLines.push(`BIC: ${v.bank.bic}`);
    textLines.push(`${s.bank.variableSymbol}: ${v.bank.variableSymbol}`);
    if (v.bank.accountHolder) textLines.push(`${s.bank.holder}: ${v.bank.accountHolder}`);
    if (v.bank.dueAt) textLines.push(`${s.bank.dueAt}: ${date(v.bank.dueAt)}`);
    textLines.push(`${s.bank.note}: ${v.orderNumber}`);
    if (!v.bank.qrSvg) textLines.push(s.bank.qrLater);
  }
  if (v.installChoice) {
    textLines.push(
      '',
      v.installChoice === 'OWN_CERTIFIED_INSTALLER'
        ? s.install.OWN_CERTIFIED_INSTALLER(v.installerCertNumber ?? '')
        : s.install[v.installChoice],
    );
  }
  textLines.push('', `${s.items} (${v.orderNumber}):`);
  for (const i of v.items)
    textLines.push(
      `- ${i.name} · ${i.quantity} × ${money(i.unitPriceCents)} = ${money(i.lineTotalCents)}`,
    );
  if (v.discountCents > 0)
    textLines.push(`${s.discount(v.couponCode ?? '')}: -${money(v.discountCents)}`);
  textLines.push(`${s.shipping}: ${money(v.shippingCents)}`);
  if (v.paymentFeeCents) textLines.push(`${s.paymentFee}: ${money(v.paymentFeeCents)}`);
  if (v.recyclingFeesCents) textLines.push(`${s.recyclingOfWhich}: ${money(v.recyclingFeesCents)}`);
  for (const r of v.vatBreakdown)
    textLines.push(`${s.vat(formatVatRate(r.vatRateBp))}: ${money(r.vatCents)}`);
  textLines.push(`${s.total}: ${money(v.totalCents)} ${s.withVat}`);
  if (v.address) {
    textLines.push(
      '',
      s.deliveryAddress + ':',
      [
        v.address.companyName,
        `${v.address.firstName ?? ''} ${v.address.lastName ?? ''}`.trim(),
        `${v.address.street} ${v.address.streetNo}`,
        `${v.address.postalCode} ${v.address.city}`,
        v.address.pickupPointName,
      ]
        .filter(Boolean)
        .join(', '),
    );
  }
  if (kind === 'payment_confirmed' && v.invoice)
    textLines.push('', s.invoice.attached(v.invoice.number), `${s.invoice.link}: ${v.invoice.url}`);
  if (kind === 'order_created')
    textLines.push(
      '',
      s.documents.attached,
      `${s.documents.terms}: ${v.legal.termsUrl}`,
      `${s.documents.withdrawal}: ${v.legal.withdrawalUrl}`,
      '',
      s.documents.withdrawalInstruction,
    );
  textLines.push(
    '',
    `${s.orderLink}: ${v.orderUrl}`,
    '',
    s.questions,
    `${v.company.name} · ${v.company.phone} · ${v.company.email}`,
    v.company.address,
    '',
    s.footer,
    s.withdrawal,
  );
  const text = textLines.join('\n');

  // ---- html ----------------------------------------------------------------------------------
  const row = (label: string, value: string, strong = false) =>
    `<tr><td style="padding:6px 0;color:#5B6672;font-size:15px">${esc(label)}</td><td style="padding:6px 0;text-align:right;font-family:'IBM Plex Mono',ui-monospace,monospace;font-size:15px;${strong ? 'font-weight:600' : ''}">${esc(value)}</td></tr>`;
  const items = v.items
    .map(
      (i) =>
        `<tr><td style="padding:8px 0;border-bottom:1px solid #E1E5EA;font-size:15px">${esc(i.name)}<br><span style="color:#5B6672;font-family:'IBM Plex Mono',ui-monospace,monospace;font-size:12px">${i.quantity} × ${esc(money(i.unitPriceCents))} · ${esc(i.sku)}</span></td><td style="padding:8px 0;border-bottom:1px solid #E1E5EA;text-align:right;font-family:'IBM Plex Mono',ui-monospace,monospace;font-size:15px;vertical-align:top">${esc(money(i.lineTotalCents))}</td></tr>`,
    )
    .join('');
  const bank =
    kind === 'order_created' && v.paymentProvider === 'bank_transfer' && v.bank
      ? `<table role="presentation" width="100%" style="margin-top:20px;border:1px solid #E1E5EA;border-radius:4px;padding:16px;border-collapse:separate"><tr><td>
          <p style="margin:0 0 8px;font-weight:600">${esc(s.bank.title)}</p>
          <table role="presentation" width="100%">${row(s.bank.amount, money(v.totalCents), true)}${row(s.bank.iban, v.bank.iban.replace(/(.{4})/g, '$1 ').trim())}${v.bank.bic ? row('BIC', v.bank.bic) : ''}${row(s.bank.variableSymbol, v.bank.variableSymbol, true)}${v.bank.accountHolder ? row(s.bank.holder, v.bank.accountHolder) : ''}${v.bank.dueAt ? row(s.bank.dueAt, date(v.bank.dueAt)) : ''}${row(s.bank.note, v.orderNumber)}</table>
          ${v.bank.qrSvg ? `<div style="margin-top:12px;width:160px">${v.bank.qrSvg}</div>` : `<p style="margin:12px 0 0;color:#5B6672;font-size:13px">${esc(s.bank.qrLater)}</p>`}
        </td></tr></table>`
      : '';
  const install = v.installChoice
    ? `<p style="margin:20px 0 0;padding:12px 16px;background:#F2F4F6;border:1px solid #E1E5EA;border-radius:4px;font-size:15px">${esc(v.installChoice === 'OWN_CERTIFIED_INSTALLER' ? s.install.OWN_CERTIFIED_INSTALLER(v.installerCertNumber ?? '') : s.install[v.installChoice])}</p>`
    : '';
  const tracking =
    kind === 'shipped' && v.tracking
      ? `<p style="margin:16px 0 0;font-size:15px"><strong>${esc(s.shipped.tracking)}:</strong> ${esc(v.tracking.carrier)} ${v.tracking.number ? esc(v.tracking.number) : ''} ${v.tracking.url ? `<a href="${esc(v.tracking.url)}" style="color:#1F6FEB">${esc(v.tracking.url)}</a>` : ''}</p>`
      : '';
  const invoiceBlock =
    kind === 'payment_confirmed' && v.invoice
      ? `<p style="margin:20px 0 0;padding:12px 16px;background:#F2F4F6;border:1px solid #E1E5EA;border-radius:4px;font-size:15px">${esc(s.invoice.attached(v.invoice.number))}<br><a href="${esc(v.invoice.url)}" style="color:#1F6FEB">${esc(s.invoice.link)}</a></p>`
      : '';
  const documentsBlock =
    kind === 'order_created'
      ? `<p style="margin:20px 0 0;padding:12px 16px;background:#F2F4F6;border:1px solid #E1E5EA;border-radius:4px;font-size:14px">${esc(s.documents.attached)}<br><a href="${esc(v.legal.termsUrl)}" style="color:#1F6FEB">${esc(s.documents.terms)}</a> · <a href="${esc(v.legal.withdrawalUrl)}" style="color:#1F6FEB">${esc(s.documents.withdrawal)}</a></p>
  <p style="margin:12px 0 0;font-size:14px;color:#5B6672">${esc(s.documents.withdrawalInstruction)}</p>`
      : '';
  const address = v.address
    ? `<p style="margin:20px 0 0;font-size:15px"><strong>${esc(s.deliveryAddress)}</strong><br>${[
        v.address.companyName,
        `${v.address.firstName ?? ''} ${v.address.lastName ?? ''}`.trim(),
        `${v.address.street} ${v.address.streetNo}`,
        `${v.address.postalCode} ${v.address.city}`,
        v.address.pickupPointName,
      ]
        .filter(Boolean)
        .map((l) => esc(String(l)))
        .join('<br>')}</p>`
    : '';

  const html = `<!doctype html><html lang="${v.locale}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(subject)}</title></head>
<body style="margin:0;background:#F2F4F6;font-family:'Source Sans 3',Segoe UI,Arial,sans-serif;color:#14181D;line-height:1.6">
<table role="presentation" width="100%" style="background:#F2F4F6;padding:24px 0"><tr><td align="center">
<table role="presentation" width="600" style="max-width:600px;width:100%;background:#FFFFFF;border:1px solid #E1E5EA;border-radius:4px"><tr><td style="padding:28px 28px 8px">
  <p style="margin:0;font-family:Archivo,Segoe UI,Arial,sans-serif;font-size:24px;font-weight:700;letter-spacing:-0.01em">${esc(v.company.name)}</p>
  <div style="height:3px;width:64px;background:linear-gradient(90deg,#1F6FEB,#5B6672,#C2410C);margin:6px 0 24px"></div>
  <p style="margin:0 0 4px;color:#5B6672;font-family:'IBM Plex Mono',ui-monospace,monospace;font-size:12px;letter-spacing:.08em;text-transform:uppercase">${esc(v.orderNumber)}</p>
  <h1 style="margin:0 0 12px;font-family:Archivo,Segoe UI,Arial,sans-serif;font-size:26px;line-height:1.15">${esc(head.title)}</h1>
  <p style="margin:0 0 8px;font-size:17px">${esc(s.greeting(v.customerName))}</p>
  <p style="margin:0;font-size:17px">${esc(head.body)}</p>
  ${next ? `<p style="margin:12px 0 0;font-size:17px">${esc(next)}</p>` : ''}
  ${tracking}${bank}${install}
  <p style="margin:24px 0 8px;font-weight:600">${esc(s.items)}</p>
  <table role="presentation" width="100%" style="border-collapse:collapse">${items}</table>
  <table role="presentation" width="100%" style="margin-top:8px">${v.discountCents > 0 ? row(s.discount(v.couponCode ?? ''), `-${money(v.discountCents)}`) : ''}${row(s.shipping, money(v.shippingCents))}${v.paymentFeeCents ? row(s.paymentFee, money(v.paymentFeeCents)) : ''}${v.recyclingFeesCents ? row(s.recyclingOfWhich, money(v.recyclingFeesCents)) : ''}${v.vatBreakdown.map((r) => row(s.vat(formatVatRate(r.vatRateBp)), money(r.vatCents))).join('')}
  <tr><td style="padding:10px 0 0;border-top:1px solid #E1E5EA;font-weight:600">${esc(s.total)}</td><td style="padding:10px 0 0;border-top:1px solid #E1E5EA;text-align:right;font-family:Archivo,Segoe UI,Arial,sans-serif;font-size:22px;font-weight:600">${esc(money(v.totalCents))}</td></tr>
  <tr><td></td><td style="text-align:right;color:#5B6672;font-size:12px">${esc(s.withVat)}</td></tr></table>
  ${address}${invoiceBlock}${documentsBlock}
  <p style="margin:24px 0 0"><a href="${esc(v.orderUrl)}" style="display:inline-block;background:#1F6FEB;color:#FFFFFF;text-decoration:none;font-weight:600;padding:12px 20px;border-radius:4px">${esc(s.orderLink)}</a></p>
  <p style="margin:24px 0 0;font-size:15px;color:#5B6672">${esc(s.questions)}<br>${esc(v.company.name)} · <span style="font-family:'IBM Plex Mono',ui-monospace,monospace">${esc(v.company.phone)}</span> · ${esc(v.company.email)}<br>${esc(v.company.address)}</p>
  <p style="margin:20px 0 20px;font-size:13px;color:#5B6672;border-top:1px solid #E1E5EA;padding-top:12px">${esc(s.footer)}<br>${esc(s.withdrawal)}</p>
</td></tr></table>
</td></tr></table></body></html>`;

  return { subject, html, text };
}
