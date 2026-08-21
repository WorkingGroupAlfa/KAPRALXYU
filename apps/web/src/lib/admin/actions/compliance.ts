'use server';

import { z } from 'zod';
import type { DataRequestStatus } from '@karpan/db';
import { prisma } from '@/lib/db';
import { audit } from '../audit';
import { assertAdmin } from '../session';
import type { ActionResult } from './products';

/**
 * GDPR tooling: data-subject requests (export / anonymise), consent log, audit log.
 * Personal data lives in Customer, Order (contact snapshot + addresses), Enquiry and Cart.
 * Anonymisation keeps the accounting record (order numbers, amounts — invoices are retained
 * 10 years by law) but removes identifiers.
 */

const statusSchema = z.enum(['OPEN', 'IN_PROGRESS', 'COMPLETED', 'REJECTED']);
const emailSchema = z.string().trim().toLowerCase().email();

export async function setDataRequestStatus(
  id: string,
  status: DataRequestStatus,
): Promise<ActionResult> {
  const session = await assertAdmin('compliance.edit');
  const s = statusSchema.safeParse(status);
  if (!s.success) return { ok: false, code: 'INVALID_INPUT' };
  const done = s.data === 'COMPLETED' || s.data === 'REJECTED';
  await prisma.dataRequest.update({
    where: { id },
    data: { status: s.data, handledByAdminId: session.id, completedAt: done ? new Date() : null },
  });
  await audit(session, 'DATA_REQUEST_STATUS', 'DataRequest', id, { status: s.data });
  return { ok: true, data: undefined };
}

export interface PersonalDataExport {
  generatedAt: string;
  email: string;
  customer: unknown;
  orders: unknown[];
  enquiries: unknown[];
}

/** Article 15 access request: everything held for an e-mail address, as JSON. */
export async function exportPersonalData(email: string): Promise<ActionResult<PersonalDataExport>> {
  const session = await assertAdmin('compliance.view');
  const e = emailSchema.safeParse(email);
  if (!e.success) return { ok: false, code: 'INVALID_INPUT' };
  const where = { equals: e.data, mode: 'insensitive' as const };
  const [customer, orders, enquiries] = await Promise.all([
    prisma.customer.findFirst({ where: { email: where }, include: { addresses: true } }),
    prisma.order.findMany({
      where: { email: where },
      select: {
        orderNumber: true,
        createdAt: true,
        status: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        companyName: true,
        ico: true,
        dic: true,
        icDph: true,
        totalCents: true,
        currency: true,
        locale: true,
        customerNote: true,
        billingAddress: true,
        shippingAddress: true,
        items: {
          select: {
            productNameSnapshot: true,
            skuSnapshot: true,
            quantity: true,
            unitPriceCents: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.enquiry.findMany({ where: { email: where }, orderBy: { createdAt: 'desc' } }),
  ]);
  await audit(session, 'DATA_EXPORTED', 'DataRequest', e.data, {
    orders: orders.length,
    enquiries: enquiries.length,
  });
  return {
    ok: true,
    data: { generatedAt: new Date().toISOString(), email: e.data, customer, orders, enquiries },
  };
}

/** Article 17 erasure: pseudonymise orders + addresses, delete customer/enquiries/carts, close the request. */
export async function anonymisePersonalData(
  email: string,
  requestId: string | null,
): Promise<ActionResult<{ orders: number; enquiries: number }>> {
  const session = await assertAdmin('compliance.edit');
  const e = emailSchema.safeParse(email);
  if (!e.success) return { ok: false, code: 'INVALID_INPUT' };
  const where = { equals: e.data, mode: 'insensitive' as const };
  const stamp = `anonym-${Date.now().toString(36)}`;
  const result = await prisma.$transaction(async (tx) => {
    const orders = await tx.order.findMany({
      where: { email: where },
      select: { id: true, billingAddressId: true, shippingAddressId: true },
    });
    const ids = orders.map((o) => o.id);
    const addressIds = orders
      .flatMap((o) => [o.billingAddressId, o.shippingAddressId])
      .filter((x): x is string => Boolean(x));
    if (ids.length > 0) {
      await tx.order.updateMany({
        where: { id: { in: ids } },
        data: {
          firstName: 'Анонимизирован',
          lastName: 'клиент',
          email: `${stamp}@anonym.invalid`,
          phone: '',
          customerNote: null,
          customerId: null,
        },
      });
      for (const id of ids)
        await tx.order.update({ where: { id }, data: { accessToken: `${stamp}-${id}` } });
    }
    if (addressIds.length > 0) {
      await tx.address.updateMany({
        where: { id: { in: addressIds } },
        data: {
          firstName: null,
          lastName: null,
          street: '—',
          streetNo: '—',
          city: '—',
          postalCode: '—',
          note: null,
        },
      });
    }
    const customer = await tx.customer.findFirst({ where: { email: where }, select: { id: true } });
    if (customer) {
      await tx.address.deleteMany({
        where: { customerId: customer.id, id: { notIn: addressIds } },
      });
      await tx.cart.deleteMany({ where: { customerId: customer.id } });
      await tx.customer.delete({ where: { id: customer.id } });
    }
    const enquiries = await tx.enquiry.deleteMany({ where: { email: where } });
    if (requestId)
      await tx.dataRequest.update({
        where: { id: requestId },
        data: { status: 'COMPLETED', completedAt: new Date(), handledByAdminId: session.id },
      });
    await audit(
      session,
      'DATA_ANONYMISED',
      'DataRequest',
      requestId ?? e.data,
      { orders: ids.length, enquiries: enquiries.count },
      tx,
    );
    return { orders: ids.length, enquiries: enquiries.count };
  });
  return { ok: true, data: result };
}
