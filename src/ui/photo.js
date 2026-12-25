// The photo mode.
import { Math } from '../sim/exact.js';
import { matchState, solo, stageView } from '../sim/world.js';
import { SFX } from '../audio/sound.js';
import { scenery, viewCamera } from '../render/view.js';
import { render } from '../render/frame.js';
import { $, canvas, cssH, cssW, isTouch, padConnected, show } from './page.js';
import { net, padMenuLock, padMenuLockTo, prevNav } from './now.js';
import { panCinema } from './cinema.js';

// ---- the photo mode (M3-UI-13): while a match on this device is paused, the camera is free, what is written on the picture can go, and the picture can be kept
export const photo = { on: false, hud: false, cam: null };
export function openPhoto() {   // (exact name)
  if (matchState !== 'paused' || net.live) return; const V = viewCamera(); photo.cam = { x: (cssW / 2 - V.ox) / V.s, y: (cssH / 2 - V.oy) / V.s, h: cssH / V.s }; photo.on = true; photo.hud = false; ['pause', 'ui', 'pausebtn', 'teach'].forEach(id => show(id, false)); show('photo', true); refreshPhoto();
}
export function closePhoto() { if (!photo.on) return; photo.on = false; show('photo', false); show('pause', matchState === 'paused'); show('teach', !!(solo && solo.M.learn)); show('ui', isTouch && !padConnected); show('pausebtn', true); }   // (exact name) back to the pause menu
export function refreshPhoto(note) { $('ph-hud').textContent = 'HUD: ' + (photo.hud ? 'On' : 'Off'); $('ph-hint').textContent = note || (padConnected ? 'Stick: move. Triggers: closer and farther. A: save, X: HUD, B: back.' : isTouch ? 'One finger moves the picture, two bring it closer.' : 'Drag to move, the wheel brings it closer. Or W A S D, + and -.'); }
export function photoKey(code, again) {   // (exact name) true = used
  const D = { KeyA: [-60, 0], KeyD: [60, 0], KeyW: [0, -60], KeyS: [0, 60], ArrowLeft: [-60, 0], ArrowRight: [60, 0], ArrowUp: [0, -60], ArrowDown: [0, 60], Equal: [0, 0, 0.9], NumpadAdd: [0, 0, 0.9], Minus: [0, 0, 1.1], NumpadSubtract: [0, 0, 1.1] }[code]; if (D) { panCinema(...D); return true; }
  const O = { Escape: closePhoto, Enter: savePhoto, Space: savePhoto, KeyH: () => { photo.hud = !photo.hud; refreshPhoto(); }, Home: homePhoto, KeyR: homePhoto }[code]; if (O && !again) O(); return !!O;
}
export function photoPad(pads, nav) {   // (exact name)
  const n = k => nav[k] && !prevNav[k], gp = Array.prototype.find.call(pads || [], Boolean); if (n('b')) { padMenuLockTo(true); closePhoto(); return; } if (n('a') && !padMenuLock) savePhoto(); if (n('x')) { photo.hud = !photo.hud; refreshPhoto(); } if (n('y')) homePhoto(); if (!nav.a) padMenuLockTo(false); if (!gp) return;
  const v = i => (gp.buttons && gp.buttons[i] ? Math.max(gp.buttons[i].value || 0, gp.buttons[i].pressed ? 1 : 0) : 0), ax = i => { const x = (gp.axes && gp.axes[i]) || 0; return Math.abs(x) > 0.25 ? x : 0; }, z = v(6) - v(7), x = ax(0) + ax(2), y = ax(1) + ax(3); if (x || y || Math.abs(z) > 0.3) panCinema(x * 14, y * 14, 1 + 0.03 * (Math.abs(z) > 0.3 ? z : 0));
}
export function homePhoto() { const V = stageView(); photo.cam = { x: V.x + V.w / 2, y: V.y + V.h / 2, h: V.h }; refreshPhoto(); }
export function savePhoto() {   // (exact name) the picture as it stands there, scenery and fighters on one sheet, as a PNG file
  render(); const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = canvas.width; c.height = canvas.height; if (!g || !c.toBlob) return; g.fillStyle = '#0b0e22'; g.fillRect(0, 0, c.width, c.height); if (scenery.shown) g.drawImage($('bg'), 0, 0, c.width, c.height); g.drawImage(canvas, 0, 0);
  c.toBlob(b => { if (!b) return; const url = URL.createObjectURL(b), a = document.createElement('a'), d = new Date(), two = n => String(n).padStart(2, '0'); a.href = url; a.download = `stick-melee-${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}-${two(d.getHours())}${two(d.getMinutes())}${two(d.getSeconds())}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 2000); SFX.twinkle(); refreshPhoto('Saved as ' + a.download); }, 'image/png');
}
