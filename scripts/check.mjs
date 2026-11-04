import { readdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const checks = ['check-site-links.mjs', 'audit-zero-background.mjs', ...readdirSync(resolve(root, 'scripts')).filter(name => /^test-.*\.mjs$/.test(name)).sort()];
for (const file of checks) {
  const result = spawnSync(process.execPath, [resolve(root, 'scripts', file)], { cwd: root, stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}
console.log(`PASS · all ${checks.length} repository checks completed`);
