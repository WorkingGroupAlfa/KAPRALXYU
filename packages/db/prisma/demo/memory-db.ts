import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PGlite } from '@electric-sql/pglite';
import { pg_trgm } from '@electric-sql/pglite/contrib/pg_trgm';
import { unaccent } from '@electric-sql/pglite/contrib/unaccent';
import { PrismaPGlite } from 'pglite-prisma-adapter';
import { PrismaClient } from '@prisma/client';

type AdapterOption = NonNullable<ConstructorParameters<typeof PrismaClient>[0]>['adapter'];

const migrationsDir = join(dirname(fileURLToPath(import.meta.url)), '../migrations');

/** An empty in-process PostgreSQL (PGlite, WASM) with every migration applied. */
export async function createMemoryDb(): Promise<PGlite> {
  const pg = new PGlite({ extensions: { pg_trgm, unaccent } });
  for (const dir of readdirSync(migrationsDir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort()) {
    await pg.exec(readFileSync(join(migrationsDir, dir, 'migration.sql'), 'utf8'));
  }
  return pg;
}

/** Runs the regular seed against it. */
export async function seedMemoryDb(pg: PGlite): Promise<void> {
  (globalThis as { __seedPrisma?: PrismaClient }).__seedPrisma = new PrismaClient({
    // pglite-prisma-adapter ships older @prisma/driver-adapter-utils typings; runtime-compatible.
    adapter: new PrismaPGlite(pg) as unknown as AdapterOption,
  });
  const { seeded } = await import('../seed/index.js');
  await seeded;
}
