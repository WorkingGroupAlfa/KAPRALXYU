import { unstable_cache } from '@/lib/data-cache';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { cacheTags } from '@/lib/cache';

/**
 * Active redirects as a compact JSON map for the middleware (edge has no Prisma). Cached under the
 * `redirects` tag; the admin editor revalidates it on every change. Response is small (a few KB).
 */
const loadRedirects = unstable_cache(
  async () => {
    const rows = await prisma.redirect.findMany({
      where: { isActive: true },
      select: { id: true, fromPath: true, toPath: true, statusCode: true },
    });
    const map: Record<string, { id: string; to: string; code: number }> = {};
    for (const r of rows) map[r.fromPath] = { id: r.id, to: r.toPath, code: r.statusCode };
    return map;
  },
  ['redirects-map'],
  { revalidate: 300, tags: [cacheTags.redirects] },
);

export async function GET(): Promise<Response> {
  const map = await loadRedirects();
  return NextResponse.json(map, {
    headers: { 'Cache-Control': 'private, max-age=60', 'X-Robots-Tag': 'noindex' },
  });
}
