import { createHash } from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';

/**
 * Consent log endpoint (GDPR accountability): stores WHAT was decided, WHEN and under WHICH policy
 * version, keyed by a random anonId. The IP is hashed with a daily salt so the log cannot be joined
 * back to a person; the raw address is never stored.
 */
const bodySchema = z.object({
  anonId: z
    .string()
    .min(8)
    .max(64)
    .regex(/^[a-zA-Z0-9_-]+$/),
  policyVersion: z.string().min(4).max(20),
  choices: z.object({ FUNCTIONAL: z.boolean(), ANALYTICS: z.boolean(), MARKETING: z.boolean() }),
});

const seen = new Map<string, number[]>();
function rateLimited(key: string, limit = 20, windowMs = 60_000): boolean {
  const now = Date.now();
  const arr = (seen.get(key) ?? []).filter((t) => now - t < windowMs);
  arr.push(now);
  seen.set(key, arr);
  if (seen.size > 5000) seen.clear();
  return arr.length > limit;
}

function ipHash(req: NextRequest): string {
  const ip =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip') ||
    '0.0.0.0';
  const day = new Date().toISOString().slice(0, 10);
  const salt = process.env.CONSENT_IP_SALT ?? process.env.ADMIN_JWT_SECRET ?? 'karpan';
  return createHash('sha256').update(`${ip}|${day}|${salt}`).digest('hex');
}

export async function POST(req: NextRequest): Promise<Response> {
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) return NextResponse.json({ ok: false }, { status: 400 });
  const hash = ipHash(req);
  if (rateLimited(hash)) return NextResponse.json({ ok: false }, { status: 429 });
  const { anonId, policyVersion, choices } = parsed.data;
  const categories = [
    'NECESSARY',
    ...Object.entries(choices)
      .filter(([, v]) => v)
      .map(([k]) => k),
  ];
  const withdrawal = !choices.FUNCTIONAL && !choices.ANALYTICS && !choices.MARKETING;
  await prisma.$transaction(async (tx) => {
    // A "reject all" after a previous consent counts as withdrawal of that consent.
    if (withdrawal) {
      await tx.consentLog.updateMany({
        where: { anonId, withdrawnAt: null },
        data: { withdrawnAt: new Date() },
      });
    }
    await tx.consentLog.create({
      data: {
        anonId,
        ipHash: hash,
        categories,
        policyVersion,
        userAgent: req.headers.get('user-agent')?.slice(0, 300) ?? null,
      },
    });
  });
  return NextResponse.json({ ok: true });
}
