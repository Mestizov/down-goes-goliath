// What a phone needs around the game: the whole screen, a screen that stays on, a back button that pauses, and new versions that arrive by themselves.
const $ = s => document.querySelector(s), nav = navigator;
export const touch = matchMedia('(hover:none) and (pointer:coarse)').matches || new URLSearchParams(location.search).has('touch');
export const installed = () => matchMedia('(display-mode:standalone)').matches || matchMedia('(display-mode:fullscreen)').matches || !!nav.standalone;
export const apple = /iPhone|iPad|iPod/.test(nav.userAgent) || nav.platform === 'MacIntel' && nav.maxTouchPoints > 1;
document.documentElement.classList.toggle('touch', touch);

// Android can go full screen from the page itself. On an iPhone only the installed app is full screen.
export function full() { const d = document.documentElement; if (touch && !document.fullscreenElement && !matchMedia('(display-mode:fullscreen)').matches) d.requestFullscreen?.({navigationUI: 'hide'})?.catch?.(() => {}); }

// the screen stays on while there is a fight, and may sleep again after it
let lock = null, want = false;
async function hold() { if (!want || lock || document.hidden || !nav.wakeLock) return; try { const l = await nav.wakeLock.request('screen'); if (!want) return l.release(); lock = l; l.addEventListener('release', () => { if (lock === l) lock = null; }); } catch {} }
export function awake(on) { if (on === want) return; want = on; if (on) hold(); else { lock?.release?.().catch?.(() => {}); lock = null; } }
document.addEventListener('visibilitychange', () => { if (!document.hidden) hold(); });

// The back button, or a swipe from the edge, would close the game in the middle of a run. It steps back one screen instead; `back` says whether there was one.
export function backButton(back) { if (!touch) return () => {}; const guard = () => { if (!history.state?.deep) history.pushState({deep: 1}, ''); }; addEventListener('popstate', () => { if (back()) guard(); }); return guard; }

// Android offers to install by itself; the offer is kept for the button on the title screen
let offer = null, tell = () => {}; addEventListener('beforeinstallprompt', e => { e.preventDefault(); offer = e; tell(); }); addEventListener('appinstalled', () => { offer = null; tell(); });
export const canInstall = () => touch && !installed() && !!offer;
export async function install() { const o = offer; offer = null; if (!o) return; o.prompt(); await o.userChoice.catch(() => {}); tell(); }

// New versions. The old one keeps running until the new one is all there; then `ready` decides when to change over.
export let version = null, waiting = null; let going = false;
export function versions(onChange, ready) {
  tell = onChange; fetch('version.json').then(r => r.ok ? r.json() : null).then(v => { if (v) { version = v; onChange(); } }).catch(() => {});
  const home = ['localhost', '127.0.0.1'].includes(location.hostname); if (!nav.serviceWorker || home && !new URLSearchParams(location.search).has('app')) return;
  const had = !!nav.serviceWorker.controller; nav.serviceWorker.addEventListener('controllerchange', () => { if (had && going) location.reload(); });
  const found = w => { if (!w || !had) return; const see = () => { if (w.state === 'installed') { waiting = w; if (ready()) change(); else onChange(); } }; see(); w.addEventListener('statechange', see); };
  nav.serviceWorker.register('sw.js').then(reg => { found(reg.waiting); found(reg.installing); reg.addEventListener('updatefound', () => found(reg.installing)); let at = Date.now(); document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - at > 6e4) { at = Date.now(); reg.update().catch(() => {}); } }); }).catch(e => console.warn('offline copy: ' + e.message));
  nav.storage?.persist?.().catch(() => {});
}
export function change() { if (!waiting) return; going = true; waiting.postMessage('go'); }
