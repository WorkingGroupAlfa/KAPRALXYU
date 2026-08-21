import 'server-only';
import { prisma } from '@/lib/db';

/**
 * Coupon evaluation (Coupon model: PERCENT in basis points, FIXED in cents, FREE_SHIPPING).
 * The discount applies to the goods lines (never to services/installation); when the coupon is
 * restricted to a category only lines of that category count. Evaluated on the cart page, in the
 * checkout preview and once more inside the order transaction (where `usedCount` is incremented).
 */
export interface CouponLine {
  lineTotalCents: number;
  isService: boolean;
  categoryId: string | null;
}

export type CouponEvaluation =
  | {
      ok: true;
      code: string;
      kind: 'PERCENT' | 'FIXED' | 'FREE_SHIPPING';
      value: number;
      discountCents: number;
      freeShipping: boolean;
    }
  | {
      ok: false;
      code: string;
      reason: 'NOT_FOUND' | 'EXPIRED' | 'EXHAUSTED' | 'MIN_ORDER' | 'NO_ELIGIBLE_LINES';
    };

export function normalizeCouponCode(raw: string): string {
  return raw.trim().toUpperCase().replace(/\s+/g, '');
}

export async function evaluateCoupon(
  rawCode: string,
  lines: CouponLine[],
  db: Pick<typeof prisma, 'coupon'> = prisma,
): Promise<CouponEvaluation> {
  const code = normalizeCouponCode(rawCode);
  if (!code) return { ok: false, code, reason: 'NOT_FOUND' };
  const coupon = await db.coupon.findUnique({ where: { code } });
  if (!coupon || !coupon.isActive) return { ok: false, code, reason: 'NOT_FOUND' };
  const now = Date.now();
  if (
    (coupon.startsAt && coupon.startsAt.getTime() > now) ||
    (coupon.endsAt && coupon.endsAt.getTime() < now)
  )
    return { ok: false, code, reason: 'EXPIRED' };
  if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses)
    return { ok: false, code, reason: 'EXHAUSTED' };
  const goods = lines.filter((l) => !l.isService);
  const eligible = coupon.appliesToCategoryId
    ? goods.filter((l) => l.categoryId === coupon.appliesToCategoryId)
    : goods;
  const eligibleCents = eligible.reduce((s, l) => s + l.lineTotalCents, 0);
  const goodsCents = goods.reduce((s, l) => s + l.lineTotalCents, 0);
  if (coupon.minOrderCents !== null && goodsCents < coupon.minOrderCents)
    return { ok: false, code, reason: 'MIN_ORDER' };
  if (coupon.kind !== 'FREE_SHIPPING' && eligibleCents <= 0)
    return { ok: false, code, reason: 'NO_ELIGIBLE_LINES' };
  const discountCents =
    coupon.kind === 'PERCENT'
      ? Math.floor((eligibleCents * coupon.value) / 10_000)
      : coupon.kind === 'FIXED'
        ? Math.min(coupon.value, eligibleCents)
        : 0;
  return {
    ok: true,
    code,
    kind: coupon.kind,
    value: coupon.value,
    discountCents,
    freeShipping: coupon.kind === 'FREE_SHIPPING',
  };
}
