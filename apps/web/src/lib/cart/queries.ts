import 'server-only';
import { buildVatBreakdown, toDbLocale, type AppLocale, type VatLine } from '@karpan/shared';
import { type Prisma, prisma } from '@/lib/db';
import { evaluateCoupon } from '@/lib/checkout/coupons';
import { productHref, type ImageDto } from '@/lib/catalog/products';
import { findCartId } from './session';
import { mediaUrl } from '@/lib/media';

/** Cart read model for the cart page, header count and (later) checkout. */

export interface CartLineDto {
  id: string;
  variantId: string;
  productId: string;
  name: string;
  variantLabel: string | null;
  sku: string;
  href: string;
  image: ImageDto | null;
  unitPriceCents: number;
  vatRateBp: number;
  recyclingFeeCents: number;
  quantity: number;
  lineTotalCents: number;
  isService: boolean;
  requiresCertifiedInstall: boolean;
  available: number | null; // null for services / on-demand
  configuration: Record<string, unknown> | null;
  weightGrams: number;
  fulfillmentKind: 'PARCEL' | 'PALLET' | 'PICKUP' | 'SERVICE_VISIT';
  productType: 'PHYSICAL' | 'SERVICE' | 'BUNDLE';
  categoryId: string | null;
}

export interface CartCouponDto {
  code: string;
  /** false when the stored code no longer applies (expired, exhausted, below minimum) — shown with the reason. */
  valid: boolean;
  reason: 'NOT_FOUND' | 'EXPIRED' | 'EXHAUSTED' | 'MIN_ORDER' | 'NO_ELIGIBLE_LINES' | null;
  kind: 'PERCENT' | 'FIXED' | 'FREE_SHIPPING' | null;
  discountCents: number;
  freeShipping: boolean;
}

export interface CartDto {
  id: string;
  lines: CartLineDto[];
  itemCount: number;
  subtotalCents: number; // gross incl. VAT, before shipping
  recyclingFeesCents: number;
  vatBreakdown: VatLine[];
  vatCents: number;
  netCents: number;
  requiresInstallChoice: boolean;
  hasInstallationService: boolean;
  /** Applied coupon (cart.couponCode), evaluated against the current lines; null when none. */
  coupon: CartCouponDto | null;
  /** Gross discount from the coupon (0 when none/invalid). */
  discountCents: number;
}

/** Products withdrawn from sale while they sat in a cart are neither shown, counted nor ordered. */
const onSale = { variant: { product: { status: 'ACTIVE' } } } satisfies Prisma.CartItemWhereInput;

export async function getCart(locale: AppLocale): Promise<CartDto | null> {
  const cartId = await findCartId();
  if (!cartId) return null;
  return getCartById(cartId, locale);
}

export async function getCartById(cartId: string, locale: AppLocale): Promise<CartDto | null> {
  const db = toDbLocale(locale);
  const cart = await prisma.cart.findUnique({
    where: { id: cartId },
    include: {
      items: {
        where: onSale,
        orderBy: { createdAt: 'asc' },
        include: {
          variant: {
            include: {
              inventory: true,
              optionValues: true,
              product: { include: { translations: { where: { locale: db } }, primaryMedia: true } },
            },
          },
        },
      },
    },
  });
  if (!cart) return null;

  const lines: CartLineDto[] = cart.items.flatMap((item) => {
    const v = item.variant;
    const p = v.product;
    const t = p.translations[0];
    if (!t) return [];
    const media = p.primaryMedia;
    const alt =
      { sk: media?.altSk, en: media?.altEn, de: media?.altDe, uk: media?.altUk }[locale] ??
      media?.altSk ??
      t.name;
    const optionLabel = v.optionValues
      .map(
        (o) =>
          ({ sk: o.valueSk, en: o.valueEn, de: o.valueDe, uk: o.valueUk || o.valueEn })[locale],
      )
      .join(', ');
    const isService = p.type === 'SERVICE';
    const available =
      isService || p.stockPolicy !== 'TRACKED'
        ? null
        : Math.max(0, (v.inventory?.quantityOnHand ?? 0) - (v.inventory?.quantityReserved ?? 0));
    return [
      {
        id: item.id,
        variantId: v.id,
        productId: p.id,
        name: t.name,
        variantLabel: optionLabel || null,
        sku: v.sku,
        href: productHref(t.slug, locale),
        image: media
          ? {
              url: media.sizeBytes > 0 ? mediaUrl(media.storageKey) : null,
              alt,
              width: media.width ?? 1200,
              height: media.height ?? 900,
              blurDataUrl: media.blurDataUrl,
            }
          : null,
        unitPriceCents: item.unitPriceOverrideCents ?? v.priceCents,
        vatRateBp: v.vatRateBp,
        recyclingFeeCents: v.recyclingFeeCents ?? 0,
        quantity: item.quantity,
        lineTotalCents: (item.unitPriceOverrideCents ?? v.priceCents) * item.quantity,
        isService,
        requiresCertifiedInstall: p.requiresCertifiedInstall,
        available,
        configuration: (item.configuration as Record<string, unknown> | null) ?? null,
        weightGrams: p.weightGrams ?? 0,
        fulfillmentKind: p.fulfillmentKind,
        productType: p.type,
        categoryId: p.categoryId,
      },
    ];
  });

  const subtotalCents = lines.reduce((sum, l) => sum + l.lineTotalCents, 0);
  const recyclingFeesCents = lines.reduce((sum, l) => sum + l.recyclingFeeCents * l.quantity, 0);
  let coupon: CartCouponDto | null = null;
  if (cart.couponCode) {
    const ev = await evaluateCoupon(cart.couponCode, lines);
    coupon = ev.ok
      ? {
          code: ev.code,
          valid: true,
          reason: null,
          kind: ev.kind,
          discountCents: ev.discountCents,
          freeShipping: ev.freeShipping,
        }
      : {
          code: ev.code,
          valid: false,
          reason: ev.reason,
          kind: null,
          discountCents: 0,
          freeShipping: false,
        };
  }
  // VAT split mirrors checkout pricing: the coupon discount is spread over the lines pro rata.
  const discountCents = coupon?.discountCents ?? 0;
  const discountFactor = subtotalCents > 0 ? (subtotalCents - discountCents) / subtotalCents : 1;
  const vatBreakdown = buildVatBreakdown(
    lines.map((l) => ({
      grossCents: Math.round(l.lineTotalCents * discountFactor),
      vatRateBp: l.vatRateBp,
    })),
  );
  const vatCents = vatBreakdown.reduce((s, v) => s + v.vatCents, 0);
  return {
    id: cart.id,
    lines,
    itemCount: lines.reduce((s, l) => s + l.quantity, 0),
    subtotalCents,
    recyclingFeesCents,
    vatBreakdown,
    vatCents,
    netCents: subtotalCents - discountCents - vatCents,
    requiresInstallChoice: lines.some((l) => l.requiresCertifiedInstall),
    hasInstallationService: lines.some((l) => l.isService),
    coupon,
    discountCents,
  };
}

export async function getCartCount(): Promise<number> {
  const cartId = await findCartId();
  if (!cartId) return 0;
  const agg = await prisma.cartItem.aggregate({
    where: { cartId, ...onSale },
    _sum: { quantity: true },
  });
  return agg._sum.quantity ?? 0;
}
