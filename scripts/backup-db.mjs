#!/usr/bin/env node
/**
 * PostgreSQL backup: pg_dump (custom format, compressed) of DATABASE_URL into ./backups (or
 * BACKUP_DIR), keeping BACKUP_KEEP_DAYS days (default 14). No dependencies — uses the pg_dump binary
 * from PATH or PG_DUMP_PATH. Intended for cron / a scheduled task:
 *
 *   0 2 * * *  cd /srv/karpan && node scripts/backup-db.mjs >> /var/log/karpan-backup.log 2>&1
 *
 * Restore (custom format):  pg_restore --clean --if-exists --no-owner -d "$DATABASE_URL" backups/<file>.dump
 * Verify a backup regularly by restoring it into a scratch database (LAUNCH-CHECKLIST.md).
 * Optional off-site copy: set BACKUP_S3_COPY_CMD to a shell command receiving the file path as $1
 * (e.g. `aws s3 cp "$1" s3://bucket/karpan/`); it runs after a successful dump.
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, statSync, unlinkSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const rootEnv = join(root, '.env');
if (existsSync(rootEnv)) process.loadEnvFile(rootEnv);

if (!process.env.DATABASE_URL) {
  console.error('backup-db: DATABASE_URL is not set');
  process.exit(2);
}
// Prisma-only query params (schema, connection_limit, pgbouncer…) are not valid libpq URI options.
const url = new URL(process.env.DATABASE_URL);
for (const key of ['schema', 'connection_limit', 'pool_timeout', 'pgbouncer', 'connect_timeout'])
  url.searchParams.delete(key);
const databaseUrl = url.toString();
const dir = resolve(process.env.BACKUP_DIR ?? join(root, 'backups'));
const keepDays = Number(process.env.BACKUP_KEEP_DAYS ?? 14);
const pgDump = process.env.PG_DUMP_PATH ?? 'pg_dump';
mkdirSync(dir, { recursive: true });

const stamp = new Date()
  .toISOString()
  .replace(/[-:]/g, '')
  .replace(/\.\d+Z$/, 'Z');
const file = join(dir, `karpan-${stamp}.dump`);

const started = Date.now();
// Windows: resolve `pg_dump` from PATH via the shell (PATHEXT), so quote paths with spaces.
const useShell = process.platform === 'win32';
const q = (arg) => (useShell && /[\s&?=]/.test(arg) ? `"${arg}"` : arg);
const child = spawn(
  q(pgDump),
  [
    '--format=custom',
    '--compress=6',
    '--no-owner',
    '--no-privileges',
    `--file=${file}`,
    databaseUrl,
  ].map(q),
  { stdio: 'inherit', shell: useShell },
);
child.on('error', (err) => {
  console.error(`backup-db: failed to start ${pgDump}: ${err.message}`);
  process.exit(1);
});
child.on('exit', (code) => {
  if (code !== 0) {
    console.error(`backup-db: pg_dump exited with ${code}`);
    if (existsSync(file)) unlinkSync(file);
    process.exit(code ?? 1);
  }
  const size = statSync(file).size;
  console.log(
    `backup-db: wrote ${file} (${(size / 1024 / 1024).toFixed(2)} MB) in ${Date.now() - started} ms`,
  );

  // Retention.
  const cutoff = Date.now() - keepDays * 24 * 60 * 60 * 1000;
  for (const name of readdirSync(dir)) {
    if (!/^karpan-\d{8}T\d{6}Z\.dump$/.test(name)) continue;
    const full = join(dir, name);
    if (statSync(full).mtimeMs < cutoff) {
      unlinkSync(full);
      console.log(`backup-db: removed old backup ${name}`);
    }
  }

  const copyCmd = process.env.BACKUP_S3_COPY_CMD;
  if (copyCmd) {
    const cp = spawn(copyCmd, [file], { stdio: 'inherit', shell: true });
    cp.on('exit', (c) => process.exit(c ?? 1));
  }
});
