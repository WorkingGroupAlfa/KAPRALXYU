import 'server-only';

import { apiBaseUrl } from '@/lib/api-url';

/**
 * Asks the api service to send transactional e-mail for an order event. Fire-and-forget:
 * a mail outage must never fail an order. The api renders templates from the DB state.
 */
export type OrderEvent = 'order_created' | 'payment_confirmed' | 'shipped';

export async function notifyOrderEvent(orderId: string, event: OrderEvent): Promise<void> {
  // DEMO BUILD: no api service is deployed — skip unless one is explicitly configured.
  if (!process.env.API_INTERNAL_URL && !process.env.API_EXTERNAL_HOSTNAME) return;
  const base = apiBaseUrl();
  const token = process.env.INTERNAL_API_TOKEN ?? '';
  try {
    const res = await fetch(`${base}/internal/orders/${encodeURIComponent(orderId)}/notify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-internal-token': token },
      body: JSON.stringify({ event }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error(`[notify] api responded ${res.status} for ${event} ${orderId}`);
  } catch (error) {
    console.error(
      `[notify] failed to reach api for ${event} ${orderId}:`,
      error instanceof Error ? error.message : error,
    );
  }
}
