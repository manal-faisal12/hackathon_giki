// Starts the PainBridge app, opens it in the browser, then starts eViacam (head-tracking mouse).
// Usage: npm start
// Override the eViacam location with the EVIACAM_PATH environment variable.
import { spawn, execSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createServer } from 'vite';

const root = path.dirname(fileURLToPath(import.meta.url));

const candidates = [
  process.env.EVIACAM_PATH,
  'C:\\Program Files (x86)\\Enable Viacam\\bin\\eviacam.exe',
  'C:\\Program Files (x86)\\eViacam\\eviacam.exe',
  'C:\\Program Files\\eViacam\\eviacam.exe',
].filter(Boolean);

function isRunning() {
  try {
    return execSync('tasklist /FI "IMAGENAME eq eviacam.exe" /NH', { encoding: 'utf8' })
      .toLowerCase()
      .includes('eviacam.exe');
  } catch {
    return false;
  }
}

function startEviacam() {
  if (isRunning()) {
    console.log('[launch] eViacam is already running.');
    return;
  }
  const exe = candidates.find((p) => existsSync(p));
  if (!exe) {
    console.warn(
      '[launch] eViacam not found. Install it, or set EVIACAM_PATH to eviacam.exe.\n' +
        '         Looked in:\n           ' + candidates.join('\n           ')
    );
    return;
  }
  // Launch through Windows' "start" (ShellExecute) so eViacam can request admin rights
  // (a plain spawn fails with EACCES), and so it runs independently of this terminal.
  const child = spawn('cmd.exe', ['/c', 'start', '""', `"${exe}"`], {
    detached: true,
    stdio: 'ignore',
    windowsVerbatimArguments: true,
  });
  child.on('error', (err) => console.warn(`[launch] Could not start eViacam: ${err.message}`));
  child.unref();
  console.log(`[launch] Starting eViacam: ${exe}`);
}

// The page calls this URL once it has fully loaded in the browser; only then is eViacam started.
const READY_URL = '/__painbridge-ready';
let eviacamStarted = false;
function startEviacamOnce() {
  if (eviacamStarted) return;
  eviacamStarted = true;
  startEviacam();
}

const startEviacamWhenPageLoads = {
  name: 'start-eviacam-when-page-loads',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use(READY_URL, (_req, res) => {
      res.statusCode = 204;
      res.end();
      startEviacamOnce();
    });
  },
  transformIndexHtml() {
    return [
      {
        tag: 'script',
        children: `addEventListener('load', () => fetch('${READY_URL}').catch(() => {}));`,
        injectTo: 'body',
      },
    ];
  },
};

// 1. Start the app and open it in the browser.
const server = await createServer({ root, plugins: [startEviacamWhenPageLoads] });
await server.listen();
server.printUrls();
server.openBrowser();
console.log('[launch] Waiting for the app to load in the browser before starting eViacam...');

// 2. Safety net: if the page never reports in (e.g. browser didn't open), start eViacam anyway.
setTimeout(startEviacamOnce, 30000);
