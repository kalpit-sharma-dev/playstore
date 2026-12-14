#!/usr/bin/env node
/**
 * Cross-platform rebuild (Windows + macOS + Linux).
 *
 * Usage:
 *   npm run rebuild
 *   node rebuild.mjs
 *   node rebuild.mjs --skip-fetch          # reuse existing JSON, rebuild dashboard only
 *   node rebuild.mjs --with-console        # also try Play Console export
 *   node rebuild.mjs --skip-fetch --open   # rebuild + open dashboard.html
 */
import { spawn } from 'child_process';
import { existsSync } from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';
import process from 'process';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const isWin = process.platform === 'win32';
const args = new Set(process.argv.slice(2));
const skipFetch = args.has('--skip-fetch');
const withConsole = args.has('--with-console');
const openDash = args.has('--open');

function run(label, script, { optional = false } = {}) {
  return new Promise((resolve, reject) => {
    console.log(`\n=== ${label} ===`);
    console.log(`> node ${script}`);
    const child = spawn(process.execPath, [script], {
      cwd: __dirname,
      stdio: 'inherit',
      shell: false,
      env: process.env,
    });
    child.on('error', reject);
    child.on('exit', (code) => {
      if (code === 0) return resolve();
      if (optional) {
        console.warn(`(optional) ${script} exited with code ${code} — continuing`);
        return resolve();
      }
      reject(new Error(`${script} failed with exit code ${code}`));
    });
  });
}

async function openDashboard() {
  const file = path.join(__dirname, 'dashboard.html');
  if (!existsSync(file)) {
    console.warn('dashboard.html not found; skip open');
    return;
  }
  const target = file;
  let cmd;
  let cmdArgs;
  if (isWin) {
    cmd = 'cmd';
    cmdArgs = ['/c', 'start', '', target];
  } else if (process.platform === 'darwin') {
    cmd = 'open';
    cmdArgs = [target];
  } else {
    cmd = 'xdg-open';
    cmdArgs = [target];
  }
  console.log(`\n=== Open dashboard ===\n> ${cmd} ${cmdArgs.join(' ')}`);
  await new Promise((resolve) => {
    const child = spawn(cmd, cmdArgs, { stdio: 'ignore', detached: true, shell: isWin });
    child.on('error', () => {
      console.warn(`Could not auto-open. Open manually: ${target}`);
      resolve();
    });
    child.on('exit', () => resolve());
    // don't keep process alive for detached openers
    child.unref?.();
    setTimeout(resolve, 500);
  });
}

function assertNodeVersion() {
  const [major, minor = 0] = process.versions.node.split('.').map(Number);
  // ReadableStream became a stable global in Node 18; cheerio/undici need modern Node.
  if (major < 18 || (major === 18 && minor < 17)) {
    throw new Error(
      `Node ${process.versions.node} is too old for Play/App Store fetch.\n` +
        `  Required: Node >= 18.17 (Node 20 LTS recommended).\n` +
        `  Fix: nvm install 20 && nvm use 20\n` +
        `       then: rm -rf node_modules && npm install && npm run rebuild\n` +
        `  Or reuse existing JSON: npm run rebuild:skip-fetch`
    );
  }
  if (typeof globalThis.ReadableStream === 'undefined') {
    throw new Error(
      `This Node build is missing global ReadableStream (needed by fetch deps).\n` +
        `  Upgrade to Node 20 LTS, then reinstall: rm -rf node_modules && npm install`
    );
  }
}

async function main() {
  console.log(`HDFC reviews rebuild (${process.platform})`);
  console.log(`Node: ${process.versions.node}`);
  console.log(`Folder: ${__dirname}`);
  if (skipFetch) console.log('Mode: --skip-fetch (reuse existing review JSON)');
  if (withConsole) console.log('Mode: --with-console (attempt Play Console export)');

  if (!skipFetch) {
    assertNodeVersion();
    await run('Fetch Android (Play Store)', 'fetch-reviews.mjs');
    await run('Fetch iOS (App Store)', 'fetch-ios-reviews.mjs');
  } else {
    for (const f of ['low-star.json', 'ios-low-star.json']) {
      if (!existsSync(path.join(__dirname, f))) {
        throw new Error(`Missing ${f}. Run without --skip-fetch first.`);
      }
    }
  }

  if (withConsole) {
    await run('Play Console export (optional)', 'fetch-play-console.mjs', { optional: true });
  }

  await run('Categorize Android reviews', 'categorize.mjs');
  await run('Enrich cross-platform summary', 'enrich-platforms.mjs');
  await run('Build dashboard data', 'build-dashboard-data.mjs');
  await run('Generate dashboard.html', 'generate-dashboard-html.mjs');

  const dash = path.join(__dirname, 'dashboard.html');
  console.log('\nDone.');
  console.log(`Dashboard: ${dash}`);
  console.log('Open that file in a browser, or re-run with --open');

  if (openDash) await openDashboard();
}

main().catch((err) => {
  console.error('\nRebuild failed:', err.message || err);
  process.exit(1);
});
