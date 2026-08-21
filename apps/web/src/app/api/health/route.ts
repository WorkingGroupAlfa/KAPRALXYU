import { NextResponse } from 'next/server';
import { apiBaseUrl } from '@/lib/api-url';
import { prisma } from '@/lib/db';

/**
 * Health endpoint for uptime monitors / orchestrators: process up, database reachable, api reachable.
 * 200 when everything is fine, 503 when the database is down (api being down degrades but does not fail
 * — the storefront still serves cached pages; checkout notifications would queue up in logs).
 */
export const dynamic = 'force-dynamic';

export async function GET(): Promise<Response> {
  const started = Date.now();
  const checks: Record<string, { ok: boolean; ms: number; detail?: string }> = {};
  try {
    const t = Date.now();
    await prisma.$queryRaw`SELECT 1`;
    checks.database = { ok: true, ms: Date.now() - t };
  } catch (err) {
    checks.database = {
      ok: false,
      ms: Date.now() - started,
      detail: err instanceof Error ? err.message : 'error',
    };
  }
  const apiUrl = apiBaseUrl();
  const t = Date.now();
  try {
    const res = await fetch(`${apiUrl}/ready`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(3000),
    });
    checks.api = {
      ok: res.ok,
      ms: Date.now() - t,
      detail: res.ok ? undefined : String(res.status),
    };
  } catch (err) {
    checks.api = {
      ok: false,
      ms: Date.now() - t,
      detail: err instanceof Error ? err.message : 'error',
    };
  }
  const ok = checks.database?.ok ?? false;
  return NextResponse.json(
    {
      status: ok ? 'ok' : 'degraded',
      service: 'karpan-web',
      version: process.env.npm_package_version ?? null,
      uptimeSeconds: Math.round(process.uptime()),
      checks,
      time: new Date().toISOString(),
    },
    { status: ok ? 200 : 503, headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } },
  );
}
