/**
 * GA4 e-commerce event payloads (dataLayer / GTM format). Pure data — the gate that decides
 * whether anything is pushed lives in `components/analytics/track.tsx` and depends on consent.
 */
export interface EcommerceItem {
  item_id: string;
  item_name: string;
  item_brand?: string;
  item_category?: string;
  price: number; // EUR, gross
  quantity: number;
}

export interface EcommercePayload {
  currency: 'EUR';
  value: number;
  items: EcommerceItem[];
  transaction_id?: string;
  shipping?: number;
  tax?: number;
  payment_type?: string;
}

export type EcommerceEvent = 'view_item' | 'add_to_cart' | 'begin_checkout' | 'purchase';

export const toEur = (cents: number): number => Math.round(cents) / 100;
