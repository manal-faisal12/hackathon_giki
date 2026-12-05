// Starts Eviacam (Enable Viacam) through the `eviacam://` link registered by scripts/setup-eviacam.ps1.
// If the link isn't registered on this computer, Chrome/Edge simply ignore it.

const KEY = 'pb-eviacam-launched';

export function launchEviacam() {
  try {
    // Top-level navigation to an external protocol hands off to Windows and does not leave the page.
    window.location.href = 'eviacam://start';
  } catch {
    /* not supported here */
  }
}

/** Auto-launch once per browser tab session (the launcher also skips it if Eviacam is already running). */
export function autoLaunchEviacamOnce() {
  if (typeof window === 'undefined') return;
  if (new URLSearchParams(window.location.search).has('demo')) return; // screenshots / rehearsal links
  if (sessionStorage.getItem(KEY)) return;
  sessionStorage.setItem(KEY, '1');
  launchEviacam();
}
