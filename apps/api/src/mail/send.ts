import { prisma } from '@karpan/db';
import { renderPayBySquare } from '@karpan/shared';
import { env } from '../env.js';
import { logger } from '../lib/logger.js';
import { renderOrderMail, type OrderMailKind, type OrderMailView } from './templates/order.js';
import type { MailLocale } from './templates/strings.js';
import { deliver, type MailAttachment } from './transport.js';

/**
 * Loads an order and sends the e-mail for the given event in the order's locale.
 * Seller identity comes from Setting("company") when the admin has filled it, else ENV/defaults.
 */

const LOCALE_PATHS: Record<MailLocale, string> = {
  sk: '/pokladna/dakujeme',
  en: '/en/checkout/thank-you',
  de: '/de/kasse/danke',
  uk: '/uk/oformlennya/dyakuyemo',
};
/** Storefront legal pages (translated slugs mirror apps/web/src/i18n/routing.ts). */
const LEGAL_PATHS: Record<MailLocale, { terms: string; withdrawal: string }> = {
  sk: { terms: '/obchodne-podmienky', withdrawal: '/odstupenie-od-zmluvy' },
  en: { terms: '/en/terms-and-conditions', withdrawal: '/en/withdrawal-from-contract' },
  de: { terms: '/de/agb', withdrawal: '/de/widerruf' },
  uk: { terms: '/uk/umovy-vykorystannya', withdrawal: '/uk/vidmova-vid-dohovoru' },
};

const ATTACHMENT_NAMES: Record<
  MailLocale,
  { terms: string; withdrawalForm: string; invoice: (n: string) => string }
> = {
  sk: {
    terms: 'obchodne-podmienky.pdf',
    withdrawalForm: 'formular-odstupenie-od-zmluvy.pdf',
    invoice: (n) => `faktura-${n}.pdf`,
  },
  en: {
    terms: 'terms-and-conditions.pdf',
    withdrawalForm: 'withdrawal-form.pdf',
    invoice: (n) => `invoice-${n}.pdf`,
  },
  de: {
    terms: 'agb.pdf',
    withdrawalForm: 'widerrufsformular.pdf',
    invoice: (n) => `rechnung-${n}.pdf`,
  },
  uk: {
    terms: 'umovy-vykorystannya.pdf',
    withdrawalForm: 'forma-vidmovy-vid-dohovoru.pdf',
    invoice: (n) => `rakhunok-${n}.pdf`,
  },
};

/**
 * Downloads a PDF rendered by the web app (invoice, terms, withdrawal form) to attach it to an
 * e-mail. Best effort: on timeout/error the mail goes out without the attachment and the body still
 * carries the link, which is logged so staff can follow up.
 */
async function fetchPdf(url: string, filename: string): Promise<MailAttachment | null> {
  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(10_000),
      headers: { accept: 'application/pdf' },
    });
    if (!res.ok || !(res.headers.get('content-type') ?? '').includes('pdf')) {
      logger.warn({ url, status: res.status }, 'mail attachment not available');
      return null;
    }
    return {
      filename,
      content: Buffer.from(await res.arrayBuffer()),
      contentType: 'application/pdf',
    };
  } catch (err) {
    logger.warn({ err, url }, 'mail attachment fetch failed');
    return null;
  }
}

async function companyView(): Promise<OrderMailView['company']> {
  const setting = await prisma.setting.findUnique({ where: { key: 'company' } });
  const c =
    (setting?.value as Partial<{
      legalName: string;
      phone: string;
      email: string;
      street: string;
      postalCode: string;
      city: string;
    }> | null) ?? null;
  return {
    name: c?.legalName ?? 'Terra Energia s. r. o.',
    phone: c?.phone ?? '+421 XXX XXX XXX', // REVIEW: company data
    email: c?.email ?? env.MAIL_FROM ?? 'info@terraenergia.sk',
    address: c ? `${c.street ?? ''}, ${c.postalCode ?? ''} ${c.city ?? ''}`.trim() : 'Landererova 7743/8, 811 09 Bratislava – mestská časť Staré Mesto',
  };
}

async function buildOrderMailView(orderId: string): Promise<OrderMailView> {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      items: true,
      shippingAddress: true,
      payments: { orderBy: { createdAt: 'desc' }, take: 1 },
      shipments: { orderBy: { createdAt: 'desc' }, take: 1 },
      invoices: { where: { isProforma: false }, orderBy: { issuedAt: 'asc' }, take: 1 },
    },
  });
  if (!order) throw new Error(`Order ${orderId} not found`);
  const invoice = order.invoices[0] ?? null;
  const locale = order.locale.toLowerCase() as MailLocale;
  const payment = order.payments[0];
  const raw =
    (payment?.rawPayload as {
      instructions?: {
        iban?: string;
        bic?: string | null;
        accountHolder?: string | null;
        variableSymbol?: string;
        dueAt?: string | null;
        payBySquare?: string | null;
      };
    } | null) ?? null;
  const instructions = raw?.instructions;
  const shipment = order.shipments[0];

  const view: OrderMailView = {
    orderNumber: order.orderNumber,
    locale,
    customerName: [order.firstName, order.lastName].filter(Boolean).join(' ') || order.email,
    email: order.email,
    paymentProvider: order.paymentProvider ?? 'bank_transfer',
    totalCents: order.totalCents,
    discountCents: order.discountCents,
    couponCode: order.couponCode,
    shippingCents: order.shippingCents,
    paymentFeeCents: order.paymentFeeCents,
    vatBreakdown: order.vatBreakdown as OrderMailView['vatBreakdown'],
    items: order.items.map((i) => ({
      name: i.productNameSnapshot,
      sku: i.skuSnapshot,
      quantity: i.quantity,
      unitPriceCents: i.unitPriceCents,
      lineTotalCents: i.lineTotalCents,
    })),
    recyclingFeesCents: order.items.reduce((s, i) => s + i.recyclingFeeCents * i.quantity, 0),
    address: order.shippingAddress
      ? {
          companyName: order.shippingAddress.companyName,
          firstName: order.shippingAddress.firstName,
          lastName: order.shippingAddress.lastName,
          street: order.shippingAddress.street,
          streetNo: order.shippingAddress.streetNo,
          city: order.shippingAddress.city,
          postalCode: order.shippingAddress.postalCode,
          pickupPointName: order.pickupPointName,
        }
      : null,
    installChoice: order.installChoice,
    installerCertNumber: order.installerCertNumber,
    bank:
      order.paymentProvider === 'bank_transfer' && instructions?.iban && instructions.variableSymbol
        ? {
            iban: instructions.iban,
            bic: instructions.bic ?? null,
            accountHolder: instructions.accountHolder ?? null,
            variableSymbol: instructions.variableSymbol,
            dueAt: instructions.dueAt ?? null,
            payBySquare: instructions.payBySquare ?? null,
            qrSvg: instructions.payBySquare
              ? (renderPayBySquare(instructions.payBySquare)?.svg ?? null)
              : null,
          }
        : null,
    tracking: shipment
      ? { carrier: shipment.carrier, number: shipment.trackingNumber, url: shipment.trackingUrl }
      : null,
    orderUrl: `${env.NEXT_PUBLIC_SITE_URL}${LOCALE_PATHS[locale]}/${order.orderNumber}?t=${order.accessToken}`,
    invoice: invoice
      ? {
          number: invoice.invoiceNumber,
          url: `${env.NEXT_PUBLIC_SITE_URL}/api/orders/${order.orderNumber}/invoice?t=${order.accessToken}`,
        }
      : null,
    legal: {
      termsUrl: `${env.NEXT_PUBLIC_SITE_URL}${LEGAL_PATHS[locale].terms}`,
      withdrawalUrl: `${env.NEXT_PUBLIC_SITE_URL}${LEGAL_PATHS[locale].withdrawal}`,
      termsPdfUrl: `${env.NEXT_PUBLIC_SITE_URL}/api/legal/terms?locale=${locale}`,
      withdrawalFormPdfUrl: `${env.NEXT_PUBLIC_SITE_URL}/api/withdrawal-form?locale=${locale}`,
    },
    company: await companyView(),
  };
  return view;
}

/** Rendered e-mail without sending — admin preview before a status change. */
export async function previewOrderEmail(
  orderId: string,
  kind: OrderMailKind,
): Promise<{ subject: string; html: string; text: string }> {
  return renderOrderMail(kind, await buildOrderMailView(orderId));
}

export async function sendOrderEmail(
  orderId: string,
  kind: OrderMailKind,
): Promise<{ sent: boolean }> {
  const view = await buildOrderMailView(orderId);
  const mail = renderOrderMail(kind, view);
  // Durable-medium attachments: terms + withdrawal form with the confirmation, invoice once paid.
  const attachments: MailAttachment[] = [];
  if (kind === 'order_created') {
    const [terms, form] = await Promise.all([
      fetchPdf(view.legal.termsPdfUrl, ATTACHMENT_NAMES[view.locale].terms),
      fetchPdf(view.legal.withdrawalFormPdfUrl, ATTACHMENT_NAMES[view.locale].withdrawalForm),
    ]);
    for (const a of [terms, form]) if (a) attachments.push(a);
  }
  if (kind === 'payment_confirmed' && view.invoice) {
    const inv = await fetchPdf(
      view.invoice.url,
      ATTACHMENT_NAMES[view.locale].invoice(view.invoice.number),
    );
    if (inv) attachments.push(inv);
  }
  const result = await deliver({
    to: view.email,
    subject: mail.subject,
    html: mail.html,
    text: mail.text,
    bcc: kind === 'order_created' ? env.MAIL_ORDERS_TO || undefined : undefined,
    attachments,
  });
  logger.info({ orderId, kind, sent: result.sent }, 'order email');
  return { sent: result.sent };
}
