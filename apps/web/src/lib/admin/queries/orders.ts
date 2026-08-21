import 'server-only';
import type { OrderStatus, PaymentMethodKind } from '@karpan/db';
import { prisma } from '@/lib/db';
import type { Prisma } from '@karpan/db';
import { firstParam, parseTableState, type RawParams } from '../table';

export const ORDER_SORT_FIELDS = ['createdAt', 'totalCents', 'status'] as const;
export type OrderSortField = (typeof ORDER_SORT_FIELDS)[number];

const STATUSES: OrderStatus[] = [
  'PENDING',
  'AWAITING_PAYMENT',
  'PAID',
  'PROCESSING',
  'READY',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
  'REFUNDED',
];
const METHODS: PaymentMethodKind[] = ['CARD', 'WALLET', 'BANK_REDIRECT', 'BANK_TRANSFER', 'COD'];

export interface OrderListRow {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  createdAt: Date;
  email: string;
  customerName: string;
  totalCents: number;
  paymentMethodKind: PaymentMethodKind | null;
  paymentStatus: string | null;
  requiresInstallation: boolean;
  itemCount: number;
}

export async function listOrders(raw: RawParams) {
  const state = parseTableState(raw, ORDER_SORT_FIELDS, { field: 'createdAt', dir: 'desc' });
  const status = firstParam(raw, 'status');
  const method = firstParam(raw, 'method');
  const q = firstParam(raw, 'q');
  const from = firstParam(raw, 'from');
  const to = firstParam(raw, 'to');
  const where: Prisma.OrderWhereInput = {
    ...(status && STATUSES.includes(status as OrderStatus)
      ? { status: status as OrderStatus }
      : {}),
    ...(method && METHODS.includes(method as PaymentMethodKind)
      ? { paymentMethodKind: method as PaymentMethodKind }
      : {}),
    ...(from || to
      ? {
          createdAt: {
            ...(from ? { gte: new Date(from) } : {}),
            ...(to ? { lt: new Date(new Date(to).getTime() + 86_400_000) } : {}),
          },
        }
      : {}),
    ...(q
      ? {
          OR: [
            { orderNumber: { contains: q, mode: 'insensitive' } },
            { email: { contains: q, mode: 'insensitive' } },
            { lastName: { contains: q, mode: 'insensitive' } },
            { companyName: { contains: q, mode: 'insensitive' } },
            { phone: { contains: q } },
          ],
        }
      : {}),
  };
  const orderBy: Prisma.OrderOrderByWithRelationInput =
    state.sort.field === 'totalCents'
      ? { totalCents: state.sort.dir }
      : state.sort.field === 'status'
        ? { status: state.sort.dir }
        : { createdAt: state.sort.dir };
  const [total, orders] = await Promise.all([
    prisma.order.count({ where }),
    prisma.order.findMany({
      where,
      orderBy,
      skip: (state.page - 1) * state.pageSize,
      take: state.pageSize,
      include: {
        payments: { orderBy: { createdAt: 'desc' }, take: 1, select: { status: true } },
        _count: { select: { items: true } },
      },
    }),
  ]);
  const rows: OrderListRow[] = orders.map((o) => ({
    id: o.id,
    orderNumber: o.orderNumber,
    status: o.status,
    createdAt: o.createdAt,
    email: o.email,
    customerName: o.companyName ?? [o.firstName, o.lastName].filter(Boolean).join(' '),
    totalCents: o.totalCents,
    paymentMethodKind: o.paymentMethodKind,
    paymentStatus: o.payments[0]?.status ?? null,
    requiresInstallation: o.requiresInstallation,
    itemCount: o._count.items,
  }));
  return {
    rows,
    total,
    page: state.page,
    pageCount: Math.max(1, Math.ceil(total / state.pageSize)),
    state,
    filters: { status, method, q, from, to },
  };
}

export async function getOrderDetail(id: string) {
  return prisma.order.findUnique({
    where: { id },
    include: {
      items: true,
      payments: { orderBy: { createdAt: 'asc' } },
      shipments: { orderBy: { createdAt: 'asc' } },
      statusHistory: {
        orderBy: { createdAt: 'asc' },
        include: { adminUser: { select: { displayName: true } } },
      },
      shippingAddress: true,
      billingAddress: true,
      customer: { select: { id: true, isCertifiedInstaller: true, vatNumberValidatedAt: true } },
      invoices: true,
    },
  });
}

export type OrderDetail = NonNullable<Awaited<ReturnType<typeof getOrderDetail>>>;
