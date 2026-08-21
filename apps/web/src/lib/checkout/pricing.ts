import 'server-only';
import {
  buildVatBreakdown,
  repriceGross,
  resolveVat,
  type VatLine,
  type VatResolution,
} from '@karpan/shared';
import { prisma } from '@/lib/db';
import type { CartDto, CartLineDto } from '@/lib/cart/queries';

/**
 * Server-side order pricing. Everything the customer sees in the summary and everything stored
 * on the Order comes from here — never from the client.
 */

export interface PricedLine {
  line: CartLineDto;
  vatRateBp: number;
  unitPriceCents: number; // gross at the applied rate
  lineTotalCents: number;
  /** Per unit, gross — INCLUDED in unitPriceCents (informational component, shown as "z toho"). */
  recyclingFeeCents: number;
}

export interface OrderPricing {
  lines: PricedLine[];
  subtotalCents: number; // goods + services incl. VAT (recycling fees are part of the line prices)
  /** Informational: sum of recycling fees contained in subtotalCents (Act 79/2015 Z. z. disclosure). */
  recyclingFeesCents: number;
  shippingCents: number;
  paymentFeeCents: number;
  discountCents: number;
  vatBreakdown: VatLine[];
  vatCents: number;
  totalCents: number;
  vat: VatResolution;
  isReverseCharge: boolean;
}

export async function priceOrder(
  cart: CartDto,
  ctx: {
    shipToCountry: string;
    isBusiness: boolean;
    vatNumberValidated: boolean;
    shippingCents: number;
    paymentFeeCents: number;
    shippingVatRateBp?: number;
    /** Already-validated coupon discount (gross) to subtract from the goods subtotal. */
    discountCents?: number;
  },
): Promise<OrderPricing> {
  const destinationRate =
    ctx.shipToCountry !== 'SK'
      ? (
          await prisma.vatRate.findFirst({
            where: { countryCode: ctx.shipToCountry, kind: 'STANDARD', validTo: null },
            orderBy: { validFrom: 'desc' },
          })
        )?.rateBp
      : undefined;
  const vat = resolveVat({
    homeCountry: 'SK',
    shipToCountry: ctx.shipToCountry,
    isBusiness: ctx.isBusiness,
    vatNumberValidated: ctx.vatNumberValidated,
    destinationStandardRateBp: destinationRate,
  });

  const lines: PricedLine[] = cart.lines.map((line) => {
    const rate = vat.rateFor(line.vatRateBp);
    const unit = repriceGross(line.unitPriceCents, line.vatRateBp, rate);
    const fee = repriceGross(line.recyclingFeeCents, line.vatRateBp, rate);
    return {
      line,
      vatRateBp: rate,
      unitPriceCents: unit,
      lineTotalCents: unit * line.quantity,
      recyclingFeeCents: fee,
    };
  });

  const subtotalCents = lines.reduce((s, l) => s + l.lineTotalCents, 0);
  const recyclingFeesCents = lines.reduce((s, l) => s + l.recyclingFeeCents * l.line.quantity, 0);
  const shippingSourceRate = ctx.shippingVatRateBp ?? 2300;
  const shippingRate = vat.rateFor(shippingSourceRate);
  // Shipping and payment fees are configured gross at the home rate; re-price like goods.
  const shippingCents = repriceGross(ctx.shippingCents, shippingSourceRate, shippingRate);
  const paymentFeeCents = repriceGross(ctx.paymentFeeCents, shippingSourceRate, shippingRate);
  const discountCents = Math.max(0, Math.min(ctx.discountCents ?? 0, subtotalCents));

  // Discount is spread proportionally over goods lines for the VAT breakdown.
  const discountFactor = subtotalCents > 0 ? (subtotalCents - discountCents) / subtotalCents : 1;
  const vatBreakdown = buildVatBreakdown([
    ...lines.map((l) => ({
      grossCents: Math.round(l.lineTotalCents * discountFactor),
      vatRateBp: l.vatRateBp,
    })),
    ...(shippingCents ? [{ grossCents: shippingCents, vatRateBp: shippingRate }] : []),
    ...(paymentFeeCents ? [{ grossCents: paymentFeeCents, vatRateBp: shippingRate }] : []),
  ]);
  const vatCents = vatBreakdown.reduce((s, v) => s + v.vatCents, 0);
  const totalCents = subtotalCents - discountCents + shippingCents + paymentFeeCents;

  return {
    lines,
    subtotalCents,
    recyclingFeesCents,
    shippingCents,
    paymentFeeCents,
    discountCents,
    vatBreakdown,
    vatCents,
    totalCents,
    vat,
    isReverseCharge: vat.mode === 'REVERSE_CHARGE',
  };
}
