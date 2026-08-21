import 'server-only';
import type { Prisma } from '@karpan/db';

/** Converts reservations of an order into stock movements (SALE). Idempotent per order via movements check. */
export async function commitReservations(
  tx: Prisma.TransactionClient,
  orderId: string,
): Promise<void> {
  const existing = await tx.inventoryMovement.count({ where: { orderId, reason: 'SALE' } });
  if (existing > 0) return;
  const items = await tx.orderItem.findMany({
    where: { orderId, isService: false, variantId: { not: null } },
  });
  const order = await tx.order.findUnique({
    where: { id: orderId },
    select: { reservedUntil: true },
  });
  // If the cron already released the reservation, only on-hand stock moves (no double decrement).
  const stillReserved = order?.reservedUntil !== null;
  for (const item of items) {
    if (!item.variantId) continue;
    const inv = await tx.inventory.findUnique({ where: { variantId: item.variantId } });
    if (!inv) continue;
    await tx.inventory.update({
      where: { variantId: item.variantId },
      data: {
        quantityOnHand: { decrement: item.quantity },
        ...(stillReserved
          ? { quantityReserved: { decrement: Math.min(item.quantity, inv.quantityReserved) } }
          : {}),
      },
    });
    await tx.inventoryMovement.create({
      data: { variantId: item.variantId, delta: -item.quantity, reason: 'SALE', orderId },
    });
  }
  await tx.order.update({ where: { id: orderId }, data: { reservedUntil: null } });
}
