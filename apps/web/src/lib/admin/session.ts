import 'server-only';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { SignJWT } from 'jose/jwt/sign';
import { jwtVerify } from 'jose/jwt/verify';
import type { AdminRole } from '@karpan/db';
import { prisma } from '@/lib/db';
import { can, type AdminAction } from './permissions';

/**
 * Admin sessions: HS256 JWT in an httpOnly cookie, verified in middleware (edge) and again here.
 * Payload is minimal (sub, role, name); the DB is consulted so deactivated users lose access at once.
 */
export const ADMIN_COOKIE = 'karpan_admin';
const TTL = Number(process.env.ADMIN_SESSION_TTL_SECONDS ?? 43_200);

export function adminSecret(): Uint8Array {
  const secret = process.env.ADMIN_JWT_SECRET;
  if (!secret || secret.length < 16) throw new Error('ADMIN_JWT_SECRET is not set (min 16 chars)');
  return new TextEncoder().encode(secret);
}

export interface AdminSession {
  id: string;
  email: string;
  displayName: string;
  role: AdminRole;
}

/**
 * Issues the admin JWT. `sessionVersion` is embedded as the `sv` claim: bumping
 * `AdminUser.sessionVersion` (password change/reset, deactivation) invalidates every token issued
 * before the bump, which a stateless JWT otherwise cannot do.
 */
export async function createAdminSession(
  user: AdminSession,
  sessionVersion: number,
): Promise<void> {
  const token = await new SignJWT({
    role: user.role,
    name: user.displayName,
    email: user.email,
    sv: sessionVersion,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime(`${TTL}s`)
    .sign(adminSecret());
  const store = await cookies();
  store.set(ADMIN_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/admin',
    maxAge: TTL,
  });
}

export async function destroyAdminSession(): Promise<void> {
  const store = await cookies();
  store.set(ADMIN_COOKIE, '', { httpOnly: true, sameSite: 'lax', path: '/admin', maxAge: 0 });
}

/** Returns the session or null; also refreshes role/name from the DB (cheap by primary key). */
export async function getAdminSession(): Promise<AdminSession | null> {
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, adminSecret(), { algorithms: ['HS256'] });
    if (!payload.sub) return null;
    const user = await prisma.adminUser.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        email: true,
        displayName: true,
        role: true,
        isActive: true,
        sessionVersion: true,
      },
    });
    if (!user || !user.isActive) return null;
    if ((typeof payload.sv === 'number' ? payload.sv : -1) !== user.sessionVersion) return null;
    return { id: user.id, email: user.email, displayName: user.displayName, role: user.role };
  } catch {
    return null;
  }
}

/** For pages: redirect to login when unauthenticated; 403 page when the role lacks the capability. */
export async function requireAdmin(action?: AdminAction): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) {
    const h = await headers();
    const next = h.get('x-admin-path') ?? '/admin';
    // A cookie that fails the DB-side check (revoked session version, deactivated user) must be
    // cleared first, otherwise the edge guard sends /admin/login straight back here.
    const store = await cookies();
    if (store.get(ADMIN_COOKIE)) redirect(`/admin/odhlasenie?next=${encodeURIComponent(next)}`);
    redirect(`/admin/login?next=${encodeURIComponent(next)}`);
  }
  if (action && !can(session.role, action)) redirect('/admin/forbidden');
  return session;
}

/** For Server Actions: throws instead of redirecting so the client can show a toast. */
export async function assertAdmin(action?: AdminAction): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) throw new Error('UNAUTHENTICATED');
  if (action && !can(session.role, action)) throw new Error('FORBIDDEN');
  return session;
}

/** Client IP / UA for the audit trail. */
export async function requestMeta(): Promise<{ ip: string | null; userAgent: string | null }> {
  const h = await headers();
  return {
    ip: h.get('x-forwarded-for')?.split(',')[0]?.trim() ?? null,
    userAgent: h.get('user-agent') ?? null,
  };
}
