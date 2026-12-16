import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import { pg_trgm } from '@electric-sql/pglite/contrib/pg_trgm';
import { unaccent } from '@electric-sql/pglite/contrib/unaccent';
import { PrismaPGlite } from 'pglite-prisma-adapter';
import { PrismaClient } from '@prisma/client';

/**
 * DEMO BUILD: the database is an in-process PostgreSQL (PGlite, WASM) restored from the
 * seeded snapshot `demo-db.tar.gz` (built by `prisma/demo/build-snapshot.ts`). Nothing is
 * persisted: carts and orders live in memory of the running server instance only.
 *
 * Single PrismaClient per process, cached on globalThis (Next dev hot reload).
 */
type AdapterOption = NonNullable<ConstructorParameters<typeof PrismaClient>[0]>['adapter'];

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function findSnapshot(): string {
  const candidates = [
    process.env.DEMO_DB_SNAPSHOT,
    join(process.cwd(), 'demo-db.tar.gz'),
    join(process.cwd(), 'apps/web/demo-db.tar.gz'),
  ].filter((p): p is string => Boolean(p));
  const found = candidates.find((p) => existsSync(p));
  if (!found) throw new Error(`Demo DB snapshot not found (looked in ${candidates.join(', ')})`);
  return found;
}

function createClient(): PrismaClient {
  const snapshot = readFileSync(findSnapshot());
  const pg = new PGlite({
    loadDataDir: new Blob([snapshot]),
    extensions: { pg_trgm, unaccent },
  });
  return new PrismaClient({
    // pglite-prisma-adapter ships older @prisma/driver-adapter-utils typings; runtime-compatible.
    adapter: new PrismaPGlite(pg) as unknown as AdapterOption,
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });
}

export const prisma: PrismaClient = globalForPrisma.prisma ?? createClient();
globalForPrisma.prisma = prisma;

export * from '@prisma/client';
export { Prisma } from '@prisma/client';
