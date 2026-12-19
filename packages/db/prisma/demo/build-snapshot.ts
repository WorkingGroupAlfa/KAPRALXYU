/**
 * Demo build step: creates an in-process PostgreSQL (PGlite, WASM), applies every migration,
 * runs the regular seed against it and writes a gzipped data-directory snapshot. The web app
 * loads that snapshot at runtime when DATABASE_URL is not set (see src/pglite.ts).
 *
 * Usage: tsx prisma/demo/build-snapshot.ts <output.tar.gz>
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createMemoryDb, seedMemoryDb } from './memory-db.js';

const here = dirname(fileURLToPath(import.meta.url));
const out = resolve(process.argv[2] ?? join(here, '../../demo-db.tar.gz'));

const pg = await createMemoryDb();
await seedMemoryDb(pg);

await pg.query('VACUUM FULL');
await pg.query('CHECKPOINT');
const dump = await pg.dumpDataDir('gzip');
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, Buffer.from(await dump.arrayBuffer()));
console.log(`snapshot written: ${out} (${Math.round(dump.size / 1024)} KiB)`);
await pg.close();
