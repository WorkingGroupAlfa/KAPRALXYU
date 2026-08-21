'use server';

import argon2 from 'argon2';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { audit } from '../audit';
import { assertAdmin } from '../session';
import type { ActionResult } from './products';

/** Admin user management — OWNER only (`users.manage`). Passwords are argon2id; never returned. */

const roleSchema = z.enum(['OWNER', 'MANAGER', 'CONTENT', 'WAREHOUSE', 'SUPPORT']);
const createSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(120),
  displayName: z.string().trim().min(2).max(80),
  role: roleSchema,
  password: z.string().min(12).max(200),
});
const updateSchema = z.object({
  id: z.string().min(1),
  displayName: z.string().trim().min(2).max(80),
  role: roleSchema,
  isActive: z.boolean(),
});

export async function createAdminUser(raw: unknown): Promise<ActionResult<{ id: string }>> {
  const session = await assertAdmin('users.manage');
  const parsed = createSchema.safeParse(raw);
  if (!parsed.success)
    return {
      ok: false,
      code: 'INVALID_INPUT',
      message: parsed.error.issues.map((i) => i.path.join('.')).join(', '),
    };
  const exists = await prisma.adminUser.findUnique({
    where: { email: parsed.data.email },
    select: { id: true },
  });
  if (exists)
    return { ok: false, code: 'CONFLICT', message: 'Пользователь с таким e-mail уже существует.' };
  const user = await prisma.adminUser.create({
    data: {
      email: parsed.data.email,
      displayName: parsed.data.displayName,
      role: parsed.data.role,
      passwordHash: await argon2.hash(parsed.data.password, { type: argon2.argon2id }),
    },
    select: { id: true },
  });
  await audit(session, 'ADMIN_USER_CREATED', 'AdminUser', user.id, {
    email: parsed.data.email,
    role: parsed.data.role,
  });
  return { ok: true, data: user };
}

export async function updateAdminUser(raw: unknown): Promise<ActionResult> {
  const session = await assertAdmin('users.manage');
  const parsed = updateSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, code: 'INVALID_INPUT' };
  const { id, ...data } = parsed.data;
  if (id === session.id && (!data.isActive || data.role !== 'OWNER'))
    return {
      ok: false,
      code: 'CONFLICT',
      message: 'Собственную учётную запись нельзя отключить или лишить роли владельца.',
    };
  if (!data.isActive || data.role !== 'OWNER') {
    // Keep at least one active OWNER.
    const owners = await prisma.adminUser.count({
      where: { role: 'OWNER', isActive: true, id: { not: id } },
    });
    const target = await prisma.adminUser.findUnique({
      where: { id },
      select: { role: true, isActive: true },
    });
    if (target?.role === 'OWNER' && target.isActive && owners === 0)
      return {
        ok: false,
        code: 'CONFLICT',
        message: 'Должен остаться хотя бы один активный владелец.',
      };
  }
  const before = await prisma.adminUser.findUnique({
    where: { id },
    select: { displayName: true, role: true, isActive: true },
  });
  await prisma.adminUser.update({ where: { id }, data });
  await audit(session, 'ADMIN_USER_UPDATED', 'AdminUser', id, { before, after: data });
  return { ok: true, data: undefined };
}

export async function resetAdminPassword(id: string, password: string): Promise<ActionResult> {
  const session = await assertAdmin('users.manage');
  const p = z.string().min(12).max(200).safeParse(password);
  if (!p.success)
    return {
      ok: false,
      code: 'INVALID_INPUT',
      message: 'Пароль должен содержать не менее 12 знаков.',
    };
  await prisma.adminUser.update({
    where: { id },
    data: {
      passwordHash: await argon2.hash(p.data, { type: argon2.argon2id }),
      twoFactorSecret: null,
      // invalidates the user's existing sessions
      sessionVersion: { increment: 1 },
    },
  });
  await audit(session, 'ADMIN_PASSWORD_RESET', 'AdminUser', id);
  return { ok: true, data: undefined };
}
