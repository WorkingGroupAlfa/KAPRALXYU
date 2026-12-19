import { PrismaClient } from '@prisma/client';

/**
 * With DATABASE_URL the client talks to a real PostgreSQL (Neon in production). Without it, local
 * previews and preview deployments fall back to an in-process throwaway copy of the catalogue. Only
 * the module that is needed gets loaded: the fallback carries a whole PostgreSQL in WASM.
 *
 * BUILD_DB_SNAPSHOT is set only while the production build prerenders pages: a local copy of the
 * real catalogue (see prisma/catalog/build-copy.ts).
 *
 * Single PrismaClient per process, cached on globalThis (Next dev hot reload).
 */
type AdapterOption = NonNullable<ConstructorParameters<typeof PrismaClient>[0]>['adapter'];

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

async function createClient(): Promise<PrismaClient> {
  const url = process.env.BUILD_DB_SNAPSHOT ? undefined : process.env.DATABASE_URL?.trim();
  const adapter = url
    ? (await import('./postgres.js')).createAdapter(url)
    : (await import('./pglite.js')).createAdapter();
  return new PrismaClient({
    // pglite-prisma-adapter ships older @prisma/driver-adapter-utils typings; runtime-compatible.
    adapter: adapter as unknown as AdapterOption,
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
    // The defaults (2 s to get a connection, 5 s to finish) are too tight for a database that may
    // still be waking up when the customer presses "order".
    transactionOptions: { maxWait: 10_000, timeout: 15_000 },
  });
}

export const prisma: PrismaClient = globalForPrisma.prisma ?? (await createClient());
globalForPrisma.prisma = prisma;

export * from '@prisma/client';
export { Prisma } from '@prisma/client';
