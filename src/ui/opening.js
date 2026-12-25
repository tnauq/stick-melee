// The start screen: two run into each other in front of the others.
import { Math } from '../sim/exact.js';
import { FIGHTERS } from '../data/fighters.js';
import { platforms, PLAYER_INIT, setFighter, settings } from '../sim/world.js';
import { atkData, feetWorld, handWorld, updateArms, updateLegs, weaponAt } from '../sim/body.js';
import { pickAlts } from '../sim/match.js';
import { INK } from '../render/fighters.js';
import { drawStick, pictureTo, silhouetteTo, stepFlair } from '../render/figure.js';
import { scenery } from '../render/view.js';
import { CREW, crewAt, drawClash, drawSplinters, drawStreaks, roundAt, startUnit } from './start.js';
import { $, canvas, cssH, cssW, ctx, dpr } from './page.js';
import { flashMode, hatFor, isOpen, openKeys } from './saves.js';

// ---- the start screen (M3-UI-14): the two fighters picked last run into each other in front of the others, who are pictures made once. src/ui/start.js knows who stands where.
export let startT = 0, startHeld = true;
export function startHeldTo(v) { return (startHeld = v); }
export const START_Y = 0.63, crew = { key: '', pics: [] };   // START_Y: how far down the screen they meet
const duel = [0, 1].map(i => Object.assign(JSON.parse(PLAYER_INIT[i]), { x: 0, y: 0, facing: i ? -1 : 1, onGround: false, wasGround: false, trail: [], rx: 0, ry: 0 }));   // rx, ry: his fist, foot or blade in the blow, seen from him
function duelPose(d, at) { d.attackType = 'fsmash'; d.attackFrame = at; if (!at) d.attackType = null; updateArms(d); updateLegs(d); stepFlair([d]); }
function blowAt(d) { d.attackType = 'fsmash'; const a = atkData(d); return a.startup + Math.ceil(a.active / 2); }
export function openStart() {   // (exact name) from the beginning: they run in again
  startT = 0; startHeld = true; const alts = pickAlts(settings.p1, settings.alt1 || 0, settings.p2, settings.alt2 || 0);
  duel.forEach((d, i) => { setFighter(d, i ? settings.p2 : settings.p1); d.alt = alts[i]; d.hat = i ? null : hatFor(d.fighter); const mid = blowAt(d); for (let n = 0; n < 24; n++) duelPose(d, mid); const h = [handWorld(d), ...feetWorld(d), ...(d.s.weapon ? [weaponAt(d, 0.72)] : [])].sort((a, b) => (b.x - a.x) * d.facing)[0]; d.rx = h.x + 7 * d.facing; d.ry = Math.min(h.y, 10); });   // a kick lands lower: his head stays under the name
}
export function stepStart() {
  startT++; const R = roundAt(startT), e = $('start'); if (R.hit === 0 && e && e.classList) { e.classList.remove('blow'); void e.offsetWidth; e.classList.add('blow'); }
  duel.forEach(d => { const mid = blowAt(d); duelPose(d, R.k < 0.2 ? mid : R.hit > 236 && R.hit < 266 ? 0 : Math.max(1, atkData(d).startup - 2)); });
}
export function startCamera() {   // low over the stage's ground, with a slow drift
  const m = platforms[0], s = cssH / (cssW < cssH ? 640 : 470), t = scenery.t; return { s, ox: cssW / 2 - (m.x + m.w / 2 + Math.sin(t * 0.13) * 30) * s, oy: cssH * 0.965 - (m.y + Math.sin(t * 0.09) * 5) * s };
}
function castPic(q, w) {   // (exact name) one of the others in the middle of his move on a canvas of his own, w = its side on the screen (240 units); who is not won yet is a shadow
  const n = Math.min(Math.ceil(w * Math.min(dpr, 2)), canvas.width, canvas.height), cv = document.createElement('canvas'), c = cv.getContext('2d'), k = n / 240, i = q[3] < 0 ? 0 : 1, d = Object.assign(JSON.parse(PLAYER_INIT[i]), { x: 0, y: 0, facing: i ? -1 : 1, onGround: false, wasGround: false, trail: [] }); cv.width = cv.height = n;
  setFighter(d, q[0]); d.attackType = q[1]; for (let t = 1; t < 44; t++) { d.attackFrame = Math.min(t, q[2]); updateArms(d); updateLegs(d); stepFlair([d]); }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, n, n); ctx.setTransform(k, 0, 0, k, n / 2, n / 2); pictureTo(true); silhouetteTo(isOpen(q[0]) ? null : i ? '#3a1030' : '#101a4a'); drawStick(d); silhouetteTo(null); pictureTo(false); ctx.restore();
  c.drawImage(canvas, 0, 0, n, n, 0, 0, n, n); if (q[6] < 0.4) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(38, 26, 74, 0.36)'; c.fillRect(0, 0, n, n); } ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, n, n); ctx.restore(); return cv;
}
export function drawStart() {   // (exact name)
  const W = cssW, H = cssH, u = startUnit(W, H), R = roundAt(startT), calm = flashMode() !== 'normal', jolt = R.hit >= 0 && R.hit < 24 ? Math.exp(-R.hit * 0.2) * u * 0.024 * (settings.shake == null ? 100 : settings.shake) / 100 : 0, x = W / 2 + Math.sin(R.hit * 2.3) * jolt, y = H * START_Y + Math.cos(R.hit * 1.7) * jolt, K = u * 0.62 / 100;
  const key = [Math.round(u), dpr, duel.map(d => d.fighter), openKeys().length].join(); if (crew.key !== key) { crew.key = key; let idle = !duel.some(d => d.fighter === 'stick'); crew.pics = CREW.map(q => { if (!duel.some(d => d.fighter === q[0])) return q; if (!idle) return null; idle = false; return ['stick', 'nair', 14, ...q.slice(3)]; }).filter(q => q && (isOpen(q[0]) || !FIGHTERS[q[0]].secret)).map(q => { const w = u * q[5] * 1.7; return { q, w, cv: castPic(q, w) }; }); }
  const flat = () => ctx.setTransform(dpr, 0, 0, dpr, 0, 0), put = far => { crew.pics.forEach(({ q, w, cv }, i) => { if (q[6] < 0.4 !== far) return; const at = crewAt(q, startT, i, W / H); if (!at.a) return; ctx.setTransform(dpr, 0, 0, dpr, dpr * (x + at.x * u), dpr * (y + at.y * u)); ctx.rotate(at.turn * Math.PI / 180); ctx.drawImage(cv, -w / 2, -w / 2, w, w); }); flat(); };
  ctx.save(); flat(); put(true); drawStreaks(ctx, x, y, u, startT); put(false); drawClash(ctx, x, y, u, startT, calm, INK);
  duel.forEach((d, i) => { const side = i ? 1 : -1, push = R.k === 0 && !calm ? Math.sin(startT * 1.9 + i) * 0.5 * R.press : 0; ctx.setTransform(dpr * K, 0, 0, dpr * K, dpr * (x + side * R.k * u * 1.15 + push), dpr * (y - R.k * u * 0.05)); ctx.rotate(side * -0.16); ctx.translate(-d.rx, -d.ry); drawStick(d); });
  flat(); drawSplinters(ctx, x, y, u, startT); ctx.restore();
}
