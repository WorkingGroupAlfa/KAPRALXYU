import type { PGlite } from '@electric-sql/pglite';
import pg from 'pg';

/** Every table the seed fills (except AdminUser), parents before children. */
export const TABLES = [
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
export type Table = (typeof TABLES)[number];

export const selectAll = (table: string) =>
  `SELECT coalesce(json_agg(t), '[]')::text AS rows FROM "${table}" t`;

/** Opens the real database by its direct address (one lasting session, not the pooled one). */
export async function connect(): Promise<pg.Client> {
  const connectionString = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
  if (!connectionString) throw new Error('DATABASE_URL is not set');
  const address = new URL(connectionString);
  // Check the certificate, see withVerifiedTls() in src/postgres.ts.
  if (address.searchParams.get('sslmode') === 'require')
    address.searchParams.set('sslmode', 'verify-full');
  const db = new pg.Client({
    connectionString: address.toString(),
    connectionTimeoutMillis: 30_000,
  });
  await db.connect();
  return db;
}

/** Copies whole tables, ids included, into an in-process database. */
export async function copyToMemory(
  db: pg.Client,
  memory: PGlite,
  tables: readonly string[],
): Promise<void> {
  for (const table of tables) {
    const { rows } = await db.query<{ rows: string }>(selectAll(table));
    await memory.query(
      `INSERT INTO "${table}" SELECT * FROM json_populate_recordset(NULL::"${table}", $1::json)`,
      [rows[0]?.rows ?? '[]'],
    );
  }
}
