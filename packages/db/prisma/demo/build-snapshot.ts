/**
 * Demo build step: creates an in-process PostgreSQL (PGlite, WASM), applies every migration,
 * runs the regular seed against it and writes a gzipped data-directory snapshot. The web app
 * loads that snapshot at runtime (see src/index.ts), so the demo needs no external database.
 *
 * Usage: tsx prisma/demo/build-snapshot.ts <output.tar.gz>
 */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PGlite } from '@electric-sql/pglite';
import { pg_trgm } from '@electric-sql/pglite/contrib/pg_trgm';
import { unaccent } from '@electric-sql/pglite/contrib/unaccent';
import { PrismaPGlite } from 'pglite-prisma-adapter';
import { PrismaClient } from '@prisma/client';

const here = dirname(fileURLToPath(import.meta.url));
const out = resolve(process.argv[2] ?? join(here, '../../demo-db.tar.gz'));
const migrationsDir = join(here, '../migrations');

const pg = new PGlite({ extensions: { pg_trgm, unaccent } });
for (const dir of readdirSync(migrationsDir, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .sort()) {
  await pg.exec(readFileSync(join(migrationsDir, dir, 'migration.sql'), 'utf8'));
  console.log(`applied ${dir}`);
}

(globalThis as { __seedPrisma?: PrismaClient }).__seedPrisma = new PrismaClient({
  adapter: new PrismaPGlite(pg),
});
const { seeded } = await import('../seed/index.js');
await seeded;

await pg.query('VACUUM FULL');
await pg.query('CHECKPOINT');
const dump = await pg.dumpDataDir('gzip');
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, Buffer.from(await dump.arrayBuffer()));
console.log(`snapshot written: ${out} (${Math.round(dump.size / 1024)} KiB)`);
await pg.close();
