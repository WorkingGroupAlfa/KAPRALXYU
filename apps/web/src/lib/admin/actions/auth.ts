'use server';

import argon2 from 'argon2';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { limitAction } from '@/lib/rate-limit';
import { audit } from '../audit';
import { generateTotpSecret, otpauthUri, verifyTotp } from '../totp';
import { assertAdmin, createAdminSession, destroyAdminSession, requestMeta } from '../session';

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(8).max(200),
  totp: z.string().trim().max(10).optional(),
  next: z.string().max(300).optional(),
});

export type LoginResult =
  { ok: false; code: 'INVALID' | 'TOTP_REQUIRED' | 'TOTP_INVALID' | 'INACTIVE' } | never;

/** Password (argon2id) + optional TOTP. Same response time for unknown users to avoid enumeration. */
export async function login(raw: z.input<typeof loginSchema>): Promise<LoginResult> {
  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, code: 'INVALID' };
  const { email, password, totp, next } = parsed.data;
  // Brute-force guard: 10 attempts per 15 minutes per IP + e-mail (INVALID keeps the response uniform).
  if (!(await limitAction('adminLogin', 10, 15 * 60_000, email)).ok)
    return { ok: false, code: 'INVALID' };
  const user = await prisma.adminUser.findUnique({ where: { email } });
  const dummyHash =
    '$argon2id$v=19$m=65536,t=3,p=4$c29tZXNhbHQ$dummyhashdummyhashdummyhashdummyhashdummy';
  const valid = user
    ? await argon2.verify(user.passwordHash, password).catch(() => false)
    : await argon2.verify(dummyHash, password).catch(() => false);
  if (!user || !valid) {
    await auditLoginFailure(user?.id ?? null, email, 'INVALID_CREDENTIALS');
    return { ok: false, code: 'INVALID' };
  }
  if (!user.isActive) {
    await auditLoginFailure(user.id, email, 'INACTIVE');
    return { ok: false, code: 'INACTIVE' };
  }
  if (user.twoFactorSecret) {
    if (!totp) return { ok: false, code: 'TOTP_REQUIRED' };
    if (!(await verifyTotp(user.twoFactorSecret, totp))) {
      await auditLoginFailure(user.id, email, 'TOTP_INVALID');
      return { ok: false, code: 'TOTP_INVALID' };
    }
  }
  await prisma.adminUser.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  const session = {
    id: user.id,
    email: user.email,
    displayName: user.displayName,
    role: user.role,
  };
  await createAdminSession(session, user.sessionVersion);
  const meta = await requestMeta();
  await prisma.auditLog.create({
    data: {
      adminUserId: user.id,
      action: 'ADMIN_LOGIN',
      entityType: 'AdminUser',
      entityId: user.id,
      ip: meta.ip,
      userAgent: meta.userAgent,
    },
  });
  redirect(next && next.startsWith('/admin') ? next : '/admin');
}

/** Failed sign-ins are audited (without the password) so brute-force attempts are visible in the log. */
async function auditLoginFailure(adminUserId: string | null, email: string, reason: string) {
  const meta = await requestMeta();
  await prisma.auditLog
    .create({
      data: {
        adminUserId,
        action: 'ADMIN_LOGIN_FAILED',
        entityType: 'AdminUser',
        entityId: adminUserId ?? email,
        diff: { email, reason },
        ip: meta.ip,
        userAgent: meta.userAgent,
      },
    })
    .catch(() => undefined);
}

export async function logout(): Promise<never> {
  await destroyAdminSession();
  redirect('/admin/login');
}

/** Step 1 of enabling 2FA: returns a secret + otpauth URI; step 2 confirms with a valid code. */
export async function beginTotpSetup(): Promise<{ secret: string; uri: string }> {
  const session = await assertAdmin();
  const secret = generateTotpSecret();
  return { secret, uri: otpauthUri(secret, session.email) };
}

export async function confirmTotpSetup(secret: string, code: string): Promise<{ ok: boolean }> {
  const session = await assertAdmin();
  if (!(await verifyTotp(secret, code))) return { ok: false };
  await prisma.adminUser.update({ where: { id: session.id }, data: { twoFactorSecret: secret } });
  await audit(session, 'ADMIN_2FA_ENABLED', 'AdminUser', session.id);
  return { ok: true };
}

export async function disableTotp(password: string): Promise<{ ok: boolean }> {
  const session = await assertAdmin();
  // Password re-verification endpoints get the same brute-force guard as login.
  if (!(await limitAction('adminPassword', 10, 15 * 60_000, session.id)).ok) return { ok: false };
  const user = await prisma.adminUser.findUnique({ where: { id: session.id } });
  if (!user || !(await argon2.verify(user.passwordHash, password).catch(() => false)))
    return { ok: false };
  await prisma.adminUser.update({ where: { id: session.id }, data: { twoFactorSecret: null } });
  await audit(session, 'ADMIN_2FA_DISABLED', 'AdminUser', session.id);
  return { ok: true };
}

const passwordSchema = z.object({ current: z.string().min(8), next: z.string().min(12).max(200) });

export async function changePassword(
  raw: z.input<typeof passwordSchema>,
): Promise<{ ok: boolean; code?: 'INVALID' | 'WRONG' }> {
  const session = await assertAdmin();
  const parsed = passwordSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, code: 'INVALID' };
  if (!(await limitAction('adminPassword', 10, 15 * 60_000, session.id)).ok)
    return { ok: false, code: 'WRONG' };
  const user = await prisma.adminUser.findUnique({ where: { id: session.id } });
  if (!user || !(await argon2.verify(user.passwordHash, parsed.data.current).catch(() => false)))
    return { ok: false, code: 'WRONG' };
  // Bump the session version (logs out every other device) and re-issue this session.
  const updated = await prisma.adminUser.update({
    where: { id: session.id },
    data: {
      passwordHash: await argon2.hash(parsed.data.next, { type: argon2.argon2id }),
      sessionVersion: { increment: 1 },
    },
    select: { sessionVersion: true },
  });
  await createAdminSession(session, updated.sessionVersion);
  await audit(session, 'ADMIN_PASSWORD_CHANGED', 'AdminUser', session.id);
  return { ok: true };
}
