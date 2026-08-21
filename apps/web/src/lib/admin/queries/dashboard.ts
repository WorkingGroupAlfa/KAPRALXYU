import 'server-only';
import { prisma } from '@/lib/db';

/** Numbers the owner looks at every morning; each is one cheap aggregate. */
export interface DashboardData {
  todayOrders: number;
  todayRevenueCents: number;
  weekOrders: number;
  weekRevenueCents: number;
  avgOrderCents: number;
  unpaidOver48h: Array<{
    id: string;
    orderNumber: string;
    totalCents: number;
    createdAt: Date;
    email: string;
  }>;
  lowStock: Array<{
    variantId: string;
    sku: string;
    name: string;
    onHand: number;
    reorderPoint: number;
  }>;
  newLeads: Array<{
    id: string;
    type: string;
    name: string;
    phone: string;
    createdAt: Date;
    city: string | null;
  }>;
  recentOrders: Array<{
    id: string;
    orderNumber: string;
    status: string;
    totalCents: number;
    createdAt: Date;
    email: string;
  }>;
}

const PAID_STATUSES = ['PAID', 'PROCESSING', 'READY', 'SHIPPED', 'DELIVERED'] as const;

export async function getDashboard(now = new Date()): Promise<DashboardData> {
  const startOfDay = new Date(now);
  startOfDay.setHours(0, 0, 0, 0);
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const twoDaysAgo = new Date(now.getTime() - 48 * 60 * 60 * 1000);

  const [today, week, unpaid, lowStockRows, leads, recent] = await Promise.all([
    prisma.order.aggregate({
      where: { createdAt: { gte: startOfDay }, status: { in: [...PAID_STATUSES] } },
      _count: true,
      _sum: { totalCents: true },
    }),
    prisma.order.aggregate({
      where: { createdAt: { gte: weekAgo }, status: { in: [...PAID_STATUSES] } },
      _count: true,
      _sum: { totalCents: true },
    }),
    prisma.order.findMany({
      where: { status: 'AWAITING_PAYMENT', createdAt: { lt: twoDaysAgo } },
      orderBy: { createdAt: 'asc' },
      take: 10,
      select: { id: true, orderNumber: true, totalCents: true, createdAt: true, email: true },
    }),
    prisma.$queryRaw<
      Array<{ variantId: string; sku: string; name: string; onHand: number; reorderPoint: number }>
    >`
      SELECT i."variantId", v.sku, t.name, i."quantityOnHand" AS "onHand", i."reorderPoint"
      FROM "Inventory" i
      JOIN "ProductVariant" v ON v.id = i."variantId"
      JOIN "Product" p ON p.id = v."productId" AND p.status = 'ACTIVE' AND p."stockPolicy" = 'TRACKED'
      JOIN "ProductTranslation" t ON t."productId" = p.id AND t.locale = 'SK'
      WHERE i."quantityOnHand" <= i."reorderPoint"
      ORDER BY (i."quantityOnHand" - i."reorderPoint") ASC
      LIMIT 10`,
    prisma.enquiry.findMany({
      where: { status: 'NEW' },
      orderBy: { createdAt: 'desc' },
      take: 8,
      select: { id: true, type: true, name: true, phone: true, createdAt: true, city: true },
    }),
    prisma.order.findMany({
      orderBy: { createdAt: 'desc' },
      take: 8,
      select: {
        id: true,
        orderNumber: true,
        status: true,
        totalCents: true,
        createdAt: true,
        email: true,
      },
    }),
  ]);

  const weekCount = week._count;
  return {
    todayOrders: today._count,
    todayRevenueCents: today._sum.totalCents ?? 0,
    weekOrders: weekCount,
    weekRevenueCents: week._sum.totalCents ?? 0,
    avgOrderCents: weekCount ? Math.round((week._sum.totalCents ?? 0) / weekCount) : 0,
    unpaidOver48h: unpaid,
    lowStock: lowStockRows,
    newLeads: leads,
    recentOrders: recent,
  };
}
