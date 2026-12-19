import { PrismaPg } from '@prisma/adapter-pg';
import { attachDatabasePool } from '@vercel/functions';
import pg from 'pg';

/**
 * `sslmode=require` means "encrypt, do not check the certificate" to libpq, and node-postgres warns
 * about it on every start. Hosted databases have a real certificate, so it is checked.
 */
function withVerifiedTls(connectionString: string): string {
  const url = new URL(connectionString);
  if (url.searchParams.get('sslmode') === 'require') url.searchParams.set('sslmode', 'verify-full');
  return url.toString();
}

/**
 * Connection pool of one server instance. Serverless runs many instances side by side, so each one
 * keeps few connections and DATABASE_URL should be the provider's pooled address.
 */
export function createAdapter(connectionString: string): PrismaPg {
  const pool = new pg.Pool({
    connectionString: withVerifiedTls(connectionString),
    max: 5,
    idleTimeoutMillis: 5_000,
    // A free database sleeps when nobody uses it; the first connection waits for it to wake up.
    connectionTimeoutMillis: 15_000,
  });
  // A connection closed by the server while idle must not crash the process; the pool opens a new one.
  pool.on('error', (error) => console.error('[db] idle connection lost:', error.message));
  // On Vercel: idle connections are closed before the instance is frozen. Does nothing elsewhere.
  attachDatabasePool(pool);
  return new PrismaPg(pool, { disposeExternalPool: true });
}
