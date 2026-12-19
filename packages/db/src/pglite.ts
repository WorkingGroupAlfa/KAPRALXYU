import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import { pg_trgm } from '@electric-sql/pglite/contrib/pg_trgm';
import { unaccent } from '@electric-sql/pglite/contrib/unaccent';
import { PrismaPGlite } from 'pglite-prisma-adapter';

function findSnapshot(): string {
  const candidates = [
    process.env.BUILD_DB_SNAPSHOT,
    process.env.DEMO_DB_SNAPSHOT,
    join(process.cwd(), 'demo-db.tar.gz'),
    join(process.cwd(), 'apps/web/demo-db.tar.gz'),
  ].filter((p): p is string => Boolean(p));
  const found = candidates.find((p) => existsSync(p));
  if (!found)
    throw new Error(
      `DATABASE_URL is not set and no demo DB snapshot was found (looked in ${candidates.join(', ')})`,
    );
  return found;
}

/**
 * In-process PostgreSQL (PGlite, WASM) restored from the seeded snapshot `demo-db.tar.gz` (built by
 * `prisma/demo/build-snapshot.ts`). Nothing is persisted: carts and orders live in memory.
 */
export function createAdapter(): PrismaPGlite {
  const snapshot = readFileSync(findSnapshot());
  return new PrismaPGlite(
    new PGlite({ loadDataDir: new Blob([snapshot]), extensions: { pg_trgm, unaccent } }),
  );
}
