/**
 * Brings the catalogue in the real database in line with the seed files. Runs on every production
 * build and does nothing when the seed files have not changed since the last run.
 *
 * How: the current catalogue is copied into an in-process PostgreSQL, the regular seed runs there,
 * and only the rows that differ are written back, in one transaction. So
 *  - ids are kept: carts, orders and compare lists keep pointing at the same products;
 *  - only the tables listed below are ever written. Carts, orders, customers, enquiries and consents
 *    are not read, changed or deleted;
 *  - stock counts are set when a product is first added and never touched again;
 *  - a product that left the seed files is archived, not deleted (deleting would empty carts).
 *
 * The seed files are the source of truth for texts, prices, settings and delivery methods: a value
 * changed directly in the database is overwritten by the next sync. An admin panel that edits the
 * catalogue must not be used together with this script.
 *
 * Usage: tsx prisma/catalog/sync.ts [--force]   (DATABASE_URL_UNPOOLED, or DATABASE_URL)
 */
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { PGlite } from '@electric-sql/pglite';
import pg from 'pg';
import { createMemoryDb, seedMemoryDb } from '../demo/memory-db.js';
import { categories } from '../seed/data/categories.js';
import { otherProducts } from '../seed/data/products-other.js';
import { catalogProducts } from '../seed/data/products-catalog.js';

type Row = Record<string, unknown>;

/** Every table the seed fills (except AdminUser), parents before children. */
const TABLES = [
  'Media',
  'Category',
  'CategoryTranslation',
  'Brand',
  'BrandTranslation',
  'Product',
  'ProductTranslation',
  'ProductVariant',
  'PriceHistory',
  'VariantOptionValue',
  'Inventory',
  'ProductAttribute',
  'ProductMedia',
  'ProductRelation',
  'ProductDocument',
  'VatRate',
  'ShippingMethod',
  'ShippingRate',
  'Page',
  'PageTranslation',
  'FaqItem',
  'LandingFacet',
  'LandingFacetTranslation',
  'Setting',
] as const;
type Table = (typeof TABLES)[number];

/**
 * Lists that belong to a parent row. The seed only adds to them, so they are rebuilt from scratch;
 * otherwise a replaced photo or a removed question would stay forever. Nothing refers to these rows.
 * These are the only tables rows are deleted from.
 */
const REBUILT: ReadonlySet<Table> = new Set([
  'VariantOptionValue',
  'ProductAttribute',
  'ProductMedia',
  'ProductRelation',
  'ProductDocument',
  'ShippingRate',
  'PageTranslation',
  'FaqItem',
  'Setting',
]);

/** Live values that only sales and returns may change. */
const NEVER_UPDATED: Partial<Record<Table, string[]>> = {
  Inventory: ['quantityOnHand', 'quantityReserved'],
};

const HASH_KEY = 'catalog.sourceHash';
const LOCK = 'terra-catalog-sync';
const CHUNK = 400;
const here = dirname(fileURLToPath(import.meta.url));
const primaryKey = (table: Table) => (table === 'Setting' ? 'key' : 'id');
const idOf = (table: Table, row: Row) => String(row[primaryKey(table)]);

function sourceHash(): string {
  const hash = createHash('sha256');
  const seedDir = join(here, '../seed');
  const files = readdirSync(seedDir, { recursive: true, encoding: 'utf8' })
    .filter((f) => f.endsWith('.ts'))
    .map((f) => f.replaceAll('\\', '/'))
    .sort()
    .map((f) => join(seedDir, f));
  for (const file of [...files, join(here, '../schema.prisma'), join(here, 'sync.ts')])
    hash.update(readFileSync(file, 'utf8').replaceAll('\r\n', '\n')).update('\0');
  return hash.digest('hex');
}

const selectAll = (table: Table) =>
  `SELECT coalesce(json_agg(t), '[]')::text AS rows FROM "${table}" t`;

async function readMemory(memory: PGlite): Promise<Map<Table, Row[]>> {
  const out = new Map<Table, Row[]>();
  for (const table of TABLES) {
    const { rows } = await memory.query<{ rows: string }>(selectAll(table));
    out.set(table, JSON.parse(rows[0]?.rows ?? '[]') as Row[]);
  }
  return out;
}

/** Row content without the fields that differ on every seed run. */
function content(row: Row, ignore: string[]): string {
  return JSON.stringify(
    Object.entries(row)
      .filter(([key]) => !ignore.includes(key))
      .sort(([a], [b]) => (a < b ? -1 : 1)),
  );
}

/** What has to be written and removed to turn `before` into `after`. */
function diff(table: Table, before: Row[], after: Row[]): { write: Row[]; remove: string[] } {
  if (!REBUILT.has(table)) {
    const ignore = ['updatedAt', ...(NEVER_UPDATED[table] ?? [])];
    const known = new Map(before.map((r) => [idOf(table, r), content(r, ignore)]));
    return {
      write: after.filter((r) => known.get(idOf(table, r)) !== content(r, ignore)),
      remove: [],
    };
  }
  // Rebuilt rows come back with new ids: a row with the same content is the same row.
  const ignore = ['id', 'createdAt', 'updatedAt'];
  const same = new Map<string, string[]>();
  for (const r of before) {
    const key = content(r, ignore);
    same.set(key, [...(same.get(key) ?? []), idOf(table, r)]);
  }
  const write = after.filter((r) => same.get(content(r, ignore))?.pop() === undefined);
  return { write, remove: [...same.values()].flat() };
}

async function writeRows(db: pg.Client, table: Table, rows: Row[]): Promise<void> {
  const key = primaryKey(table);
  for (let i = 0; i < rows.length; i += CHUNK) {
    const chunk = rows.slice(i, i + CHUNK);
    const columns = Object.keys(chunk[0] as Row);
    const list = columns.map((c) => `"${c}"`).join(', ');
    const set = columns
      .filter((c) => c !== key && !NEVER_UPDATED[table]?.includes(c))
      .map((c) => `"${c}" = EXCLUDED."${c}"`)
      .join(', ');
    await db.query(
      `INSERT INTO "${table}" (${list}) SELECT ${list}
       FROM json_populate_recordset(NULL::"${table}", $1::json)
       ON CONFLICT ("${key}") DO UPDATE SET ${set}`,
      [JSON.stringify(chunk)],
    );
  }
}

async function sync(db: pg.Client): Promise<void> {
  const startedAt = Date.now();
  // Two deployments at once: the second waits and then finds nothing to do.
  await db.query('SELECT pg_advisory_lock(hashtext($1))', [LOCK]);
  const hash = sourceHash();
  const stored = await db.query<{ value: unknown }>('SELECT value FROM "Setting" WHERE key = $1', [
    HASH_KEY,
  ]);
  if (stored.rows[0]?.value === hash && !process.argv.includes('--force')) {
    console.log('catalogue: unchanged since the last sync, nothing to do');
    return;
  }

  const memory = await createMemoryDb();
  for (const table of TABLES) {
    const { rows } = await db.query<{ rows: string }>(selectAll(table));
    await memory.query(
      `INSERT INTO "${table}" SELECT * FROM json_populate_recordset(NULL::"${table}", $1::json)
       ON CONFLICT DO NOTHING`,
      [rows[0]?.rows ?? '[]'],
    );
  }
  await memory.query('DELETE FROM "Setting" WHERE key = $1', [HASH_KEY]);
  const before = await readMemory(memory);

  for (const table of REBUILT) await memory.query(`DELETE FROM "${table}"`);
  await seedMemoryDb(memory);
  const skus = [...catalogProducts, ...otherProducts].map((p) => p.sku);
  const slugs = categories.map((c) => c.slug);
  await memory.query(
    `UPDATE "Product" SET status = 'ARCHIVED' WHERE status <> 'ARCHIVED' AND sku <> ALL($1::text[])`,
    [skus],
  );
  await memory.query(
    `UPDATE "Product" SET status = 'ACTIVE' WHERE status = 'ARCHIVED' AND sku = ANY($1::text[])`,
    [skus],
  );
  await memory.query(
    `UPDATE "Category" SET "isActive" = (slug = ANY($1::text[])) WHERE "isActive" <> (slug = ANY($1::text[]))`,
    [slugs],
  );
  const after = await readMemory(memory);
  await memory.close();

  const report: string[] = [];
  await db.query('BEGIN');
  try {
    const changes = TABLES.map((table) => ({
      table,
      ...diff(table, before.get(table) ?? [], after.get(table) ?? []),
    }));
    for (const { table, remove } of changes.toReversed())
      if (remove.length)
        await db.query(`DELETE FROM "${table}" WHERE "${primaryKey(table)}" = ANY($1::text[])`, [
          remove,
        ]);
    for (const { table, write, remove } of changes) {
      await writeRows(db, table, write);
      if (write.length || remove.length) report.push(`${table} +${write.length} -${remove.length}`);
    }
    await db.query(
      `INSERT INTO "Setting" (key, value, "updatedAt") VALUES ($1, to_jsonb($2::text), now())
       ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, "updatedAt" = now()`,
      [HASH_KEY, hash],
    );
    await db.query('COMMIT');
  } catch (error) {
    await db.query('ROLLBACK');
    throw error;
  }
  await db.query('ANALYZE');
  console.log(
    `catalogue: synced in ${Date.now() - startedAt} ms (${report.join(', ') || 'no row changed'})`,
  );
}

const connectionString = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
if (!connectionString) throw new Error('catalog sync: DATABASE_URL is not set');
const address = new URL(connectionString);
// Check the certificate, see withVerifiedTls() in src/postgres.ts.
if (address.searchParams.get('sslmode') === 'require')
  address.searchParams.set('sslmode', 'verify-full');
const db = new pg.Client({
  connectionString: address.toString(),
  connectionTimeoutMillis: 30_000,
});
await db.connect();
try {
  await sync(db);
} finally {
  await db.end();
}
