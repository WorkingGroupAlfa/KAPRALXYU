import type { OrderStatus } from '@karpan/db';

/**
 * Allowed order status transitions (admin). PAID is reached only through the payment path
 * (mark-paid → stock commit + invoice + e-mail); REFUNDED only through the refund path
 * (Payment.refundedCents), never by hand. COD orders start in PROCESSING and are marked paid later.
 */
export const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ['AWAITING_PAYMENT', 'PROCESSING', 'CANCELLED'],
  AWAITING_PAYMENT: ['PAID', 'CANCELLED'],
  PAID: ['PROCESSING', 'READY', 'SHIPPED', 'CANCELLED'],
  PROCESSING: ['READY', 'SHIPPED', 'CANCELLED'],
  READY: ['SHIPPED', 'DELIVERED', 'CANCELLED'],
  SHIPPED: ['DELIVERED'],
  DELIVERED: [],
  CANCELLED: [],
  REFUNDED: [],
};

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  PENDING: 'Ожидает',
  AWAITING_PAYMENT: 'Ожидает оплаты',
  PAID: 'Оплачен',
  PROCESSING: 'В обработке',
  READY: 'Готов',
  SHIPPED: 'Отправлен',
  DELIVERED: 'Доставлен',
  CANCELLED: 'Отменён',
  REFUNDED: 'Возвращён',
};
