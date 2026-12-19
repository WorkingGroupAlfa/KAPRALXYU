import 'server-only';
import { randomBytes } from 'node:crypto';
import { cookies } from 'next/headers';
import { toDbLocale, type AppLocale } from '@karpan/shared';
import { prisma } from '@/lib/db';

/**
 * Anonymous cart session. The cookie holds an opaque random token (NECESSARY category —
 * it exists only to keep the visitor's own basket). It is set the first time something is
 * added to the cart, never on plain browsing, so pages stay static and no cookie is
 * written before an explicit user action.
 */
export const CART_COOKIE = 'terra_cart';
const CART_TTL_DAYS = 30;

export function newSessionToken(): string {
  return randomBytes(24).toString('base64url');
}

export async function readCartToken(): Promise<string | null> {
  const store = await cookies();
  return store.get(CART_COOKIE)?.value ?? null;
}

/** Sets the cookie; only callable from Server Actions / Route Handlers. */
export async function writeCartToken(token: string): Promise<void> {
  const store = await cookies();
  store.set(CART_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * CART_TTL_DAYS,
  });
}

function expiresAt(): Date {
  return new Date(Date.now() + CART_TTL_DAYS * 24 * 60 * 60 * 1000);
}

/** Returns the current cart id or null (no cookie / expired). Does not create anything. */
export async function findCartId(): Promise<string | null> {
  const token = await readCartToken();
  if (!token) return null;
  const cart = await prisma.cart.findUnique({
    where: { sessionToken: token },
    select: { id: true, expiresAt: true },
  });
  if (!cart || cart.expiresAt < new Date()) return null;
  return cart.id;
}

/** Returns the cart id, creating cart + cookie when needed (mutations only). */
export async function ensureCartId(locale: AppLocale): Promise<string> {
  const token = await readCartToken();
  if (token) {
    const cart = await prisma.cart.findUnique({
      where: { sessionToken: token },
      select: { id: true, expiresAt: true },
    });
    if (cart && cart.expiresAt > new Date()) {
      await prisma.cart.update({
        where: { id: cart.id },
        data: { expiresAt: expiresAt(), locale: toDbLocale(locale) },
      });
      // The cookie lives as long as the cart, or an active cart would be lost after 30 days.
      await writeCartToken(token);
      return cart.id;
    }
  }
  const fresh = newSessionToken();
  const cart = await prisma.cart.create({
    data: { sessionToken: fresh, locale: toDbLocale(locale), expiresAt: expiresAt() },
  });
  await writeCartToken(fresh);
  return cart.id;
}
