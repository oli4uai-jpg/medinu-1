import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

process.on('uncaughtException', (err) => {
  console.error('[CSC GlobalPath] Uncaught Exception:', err);
});

process.on('unhandledRejection', (reason) => {
  console.error('[CSC GlobalPath] Unhandled Rejection:', reason);
});

// Anchor all paths to the actual directory of server.js (independent of Hostinger cwd)
const rootDir = path.dirname(fileURLToPath(import.meta.url));
process.env.CSC_APP_ROOT = rootDir;

// Ensure production mode when started via `node server.js` (e.g., Hostinger Express runtime)
if (!process.env.NODE_ENV) {
  process.env.NODE_ENV = 'production';
}

const distIndex = path.join(rootDir, 'dist', 'index.html');
const distServer = path.join(rootDir, 'dist', 'server.mjs');

async function boot() {
  // If deployed without a pre-build step (Build command: none), build the Vite frontend once
  if (process.env.NODE_ENV === 'production' && !fs.existsSync(distIndex)) {
    console.log('[CSC GlobalPath] dist/index.html not found — running Vite production build...');
    const { build } = await import('vite');
    await build({ root: rootDir, configFile: path.join(rootDir, 'vite.config.ts') });
  }

  // Prefer the pre-compiled production server bundle created by `npm run build`
  if (fs.existsSync(distServer)) {
    await import(pathToFileURL(distServer).href);
    return;
  }

  // Fallback: load TypeScript server directly via tsx ESM loader
  const { register } = await import('tsx/esm/api');
  register();
  await import(pathToFileURL(path.join(rootDir, 'server.ts')).href);
}

boot().catch((err) => {
  console.error('[CSC GlobalPath] Failed to start server:', err);
  process.exit(1);
});
