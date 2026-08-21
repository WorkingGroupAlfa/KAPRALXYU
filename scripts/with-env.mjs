#!/usr/bin/env node
/**
 * Runs a command with the repo-root .env loaded (Node built-in loader, no dependencies).
 * Usage: node scripts/with-env.mjs <command> [...args]
 * Example: node ../../scripts/with-env.mjs prisma migrate dev
 */
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootEnv = resolve(dirname(fileURLToPath(import.meta.url)), '..', '.env');
if (existsSync(rootEnv)) {
  process.loadEnvFile(rootEnv);
}

const [command, ...args] = process.argv.slice(2);
if (!command) {
  console.error('with-env: missing command');
  process.exit(2);
}

const child = spawn(command, args, { stdio: 'inherit', shell: true, env: process.env });
child.on('exit', (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  process.exit(code ?? 1);
});
