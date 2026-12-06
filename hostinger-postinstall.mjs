import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const isHostingerBuild =
  rootDir.includes('/hbuilds/') ||
  process.cwd().includes('/hbuilds/') ||
  Boolean(process.env.HOSTINGER);

const distIndex = path.join(rootDir, 'dist', 'index.html');
const distServer = path.join(rootDir, 'dist', 'server.mjs');

// Automatically compile frontend + Express bundle during Hostinger's `npm install`
// so deployment succeeds even if Hostinger's Build command is left as "none".
if (isHostingerBuild && (!fs.existsSync(distIndex) || !fs.existsSync(distServer))) {
  console.log('[CSC GlobalPath] Hostinger build detected — compiling dist/ and dist/server.mjs...');
  execSync('npm run build', { cwd: rootDir, stdio: 'inherit' });
}
