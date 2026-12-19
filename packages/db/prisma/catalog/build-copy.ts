/**
 * Copies the catalogue of the real database into a local snapshot for `next build`. Vercel builds in
 * the USA and the database is in Frankfurt: prerendering 1200 pages over that distance takes a
 * quarter of an hour, reading the tables once takes seconds. Ids are the same, so the prerendered
 * "add to cart" buttons work against the real database. Holds no carts, orders or customers.
 *
 * Usage: tsx prisma/catalog/build-copy.ts <output.tar.gz>
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { createMemoryDb } from '../demo/memory-db.js';
import { connect, copyToMemory, TABLES } from './tables.js';

const target = process.argv[2];
if (!target) throw new Error('build-copy: missing output path');
const out = resolve(target);

const startedAt = Date.now();
const memory = await createMemoryDb();
const db = await connect();
try {
  await copyToMemory(db, memory, [...TABLES, 'Banner', 'Redirect']);
} finally {
  await db.end();
}
await memory.query('CHECKPOINT');
const dump = await memory.dumpDataDir('gzip');
await memory.close();
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, Buffer.from(await dump.arrayBuffer()));
console.log(`catalogue copied for the build in ${Date.now() - startedAt} ms`);
