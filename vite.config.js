import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { existsSync } from 'node:fs';
import { dirname } from 'node:path';
import { execFile } from 'node:child_process';

const TASK = 'PainBridgeEviacam'; // created by: scripts/setup-eviacam.ps1 -NoUacPrompt (admin, once)

/**
 * Dev only: start Eviacam (Enable Viacam) when `npm run dev` starts, unless it is already running.
 * eviacam.exe requires administrator rights, so:
 *   1. if the scheduled task exists, run it (elevated, no prompt);
 *   2. otherwise ask Windows to start it elevated (shows the UAC "Yes/No" prompt).
 * Override the path with EVIACAM_PATH, or disable with PAINBRIDGE_NO_EVIACAM=1.
 */
function startEviacam() {
  return {
    name: 'painbridge-start-eviacam',
    apply: 'serve',
    configureServer(server) {
      // Only once per `npm run dev` process, not on every config reload.
      if (process.platform !== 'win32' || process.env.PAINBRIDGE_NO_EVIACAM || globalThis.__pbEviacam) return;
      globalThis.__pbEviacam = true;
      const log = server.config.logger;
      server.httpServer?.once('listening', () => {
        const exe = [
          process.env.EVIACAM_PATH,
          'C:\\Program Files (x86)\\Enable Viacam\\bin\\eviacam.exe',
          'C:\\Program Files\\Enable Viacam\\bin\\eviacam.exe',
        ].find((p) => p && existsSync(p));
        if (!exe) return log.warn('  Eviacam not found. Install Enable Viacam or set EVIACAM_PATH.');

        execFile('tasklist', ['/FI', 'IMAGENAME eq eviacam.exe', '/NH'], (err, out = '') => {
          if (!err && out.toLowerCase().includes('eviacam.exe')) return log.info('  Eviacam already running.');

          execFile('schtasks', ['/Run', '/TN', TASK], (taskErr) => {
            if (!taskErr) return log.info('  Started Eviacam head tracking.');
            // No scheduled task: start elevated via PowerShell (Windows shows a UAC prompt).
            const ps = `Start-Process -FilePath '${exe}' -WorkingDirectory '${dirname(exe)}' -Verb RunAs`;
            execFile('powershell', ['-NoProfile', '-WindowStyle', 'Hidden', '-Command', ps], { windowsHide: true }, (psErr) => {
              if (psErr) log.warn('  Could not start Eviacam (UAC prompt declined?). Use the Eviacam button in the app.');
              else log.info('  Started Eviacam head tracking.');
            });
          });
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), startEviacam()],
  server: {
    port: 5173,
    open: true, // open the app in the default browser when the dev server starts
  },
});
