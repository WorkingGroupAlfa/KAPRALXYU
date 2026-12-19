#!/usr/bin/env node
/**
 * Builds the storefront for Vercel.
 *  - DATABASE_URL set (production): applies new migrations, syncs the catalogue (see
 *    packages/db/prisma/catalog/sync.ts) and lets the pages read the real database.
 *  - not set (preview deployments, local previews): packs a throwaway in-memory database instead.
 */
import { spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function run(command, env = {}) {
  console.log(`> ${command}`);
  const { status } = spawnSync(command, {
    cwd: root,
    stdio: 'inherit',
    shell: true,
    env: { ...process.env, ...env },
  });
  if (status !== 0) process.exit(status ?? 1);
}

run('pnpm -r --filter "./packages/*" build');
if (process.env.DATABASE_URL) {
  // Migrations take locks and need one lasting session: the direct address, not the pooled one.
  const direct = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
  run('pnpm --filter @karpan/db exec prisma migrate deploy', { DATABASE_URL: direct });
  run('pnpm --filter @karpan/db exec tsx prisma/catalog/sync.ts');
} else {
  run(
    'pnpm --filter @karpan/db exec tsx prisma/demo/build-snapshot.ts ../../apps/web/demo-db.tar.gz',
  );
}
run('pnpm --filter @karpan/web build');
