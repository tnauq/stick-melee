// The game as an app: installing, full screen, playing without a network.
import { resize } from '../render/view.js';
import { $, bindTap, isTouch, show } from './page.js';

// The game as an app (M4-REL-01, M4-REL-02): the whole screen, on the home screen, without a network (sw.js)
let installAsk = null;   // the browser's own question, kept until the button is pressed
function isApp() { try { return navigator.standalone === true || matchMedia('(display-mode: standalone)').matches || (matchMedia('(display-mode: fullscreen)').matches && !isFull()); } catch (e) { return false; } }   // (exact name) started from the home screen
function canFull() { return !!(document.fullscreenEnabled || document.webkitFullscreenEnabled); }
function isFull() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }
function fullScreen() {   // (exact name) there and back; phones turn to landscape where they can be told to
  const d = document, e = d.documentElement; if (!canFull()) return; if (isFull()) { (d.exitFullscreen || d.webkitExitFullscreen).call(d); return; }
  const done = (e.requestFullscreen || e.webkitRequestFullscreen).call(e, { navigationUI: 'hide' }), turn = () => { try { const o = window.screen.orientation; if (isTouch && o && o.lock) o.lock('landscape').catch(() => {}); } catch (x) {} }; if (done && done.then) done.then(turn, () => {}); else turn();
}
function installWords() { return isApp() ? 'You are playing the installed game' : installAsk ? 'On your home screen like any app; plays without a network too' : /iP(hone|ad|od)/.test(navigator.userAgent || '') || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ? 'In Safari: Share, then Add to Home Screen. Plays without a network too' : 'In the menu of your browser: Install, or Add to Home screen. Plays without a network too'; }
export function showApp() { const T = (id, t) => { const e = $(id); if (e) e.textContent = t; }; T('n-full', 'Full screen: ' + (isFull() || isApp() ? 'On' : 'Off')); T('n-install', isApp() ? 'Installed' : 'Install the game'); T('w-n-install', installWords()); show('m-full', isTouch && canFull() && !isApp() && !isFull()); }   // (exact name)
// The shelf (sw.js) gets exactly the files this start has asked for, and every module the page names in its head: a browser stops counting what it has fetched at 250. After another language has been fetched, once more.
export function keepFiles() {   // (exact name)
  const S = typeof navigator !== 'undefined' && navigator.serviceWorker, home = S && new URL('./', location.href).href; if (!S || !S.getRegistration) return; const L = [home, ...performance.getEntriesByType('resource').map(q => q.name), ...[...document.querySelectorAll('link[rel=modulepreload]')].map(e => e.href), ...['manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'maskable-512.png', 'apple-180.png'].map(f => home + 'app/' + f)];
  S.getRegistration().then(r => { if (r && r.active) r.active.postMessage({ keep: L.filter(u => !u.includes('/app/music/')) }); }).catch(() => {});
}
export function wireApp() {   // once, when the page is there: its buttons and listeners
  bindTap('n-full', fullScreen);
  bindTap('m-full', fullScreen);
  bindTap('n-install', () => { if (!installAsk) return; const q = installAsk; installAsk = null; q.prompt(); });
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installAsk = e; showApp(); });
  for (const k of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(k, () => { resize(); showApp(); });
  showApp();
  if (navigator.serviceWorker && typeof location !== 'undefined') {
    const S = navigator.serviceWorker, home = new URL('./', location.href).href; if (/[?&]fresh\b/.test(location.search)) S.getRegistrations().then(L => Promise.all(L.map(r => r.unregister()))).then(() => caches.keys()).then(L => Promise.all(L.map(k => caches.delete(k)))).then(() => { location.href = home; });
    else if (location.protocol === 'https:' || /[?&]app\b/.test(location.search)) S.register('./sw.js', { updateViaCache: 'none' }).then(() => S.ready).then(() => setTimeout(keepFiles, 4000)).catch(() => {});   // this start went well
  }
}
