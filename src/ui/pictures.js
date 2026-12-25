// Pictures of fighters, stages, hats and items for the screens, and the unlocks.
import { Math } from '../sim/exact.js';
import { FIGHTER_KEYS } from '../sim/tables.js';
import { FIGHTERS } from '../data/fighters.js';
import { TRAILS } from '../data/glow.js';
import { HUD_FACE } from '../data/hud.js';
import { ITEM_TYPES } from '../data/items.js';
import { STAGES } from '../data/stages.js';
import { UNLOCKS } from '../data/unlocks.js';
import { currentStage, currentStageTo, getPlatforms, platforms, platformsTo, PLAYER_INIT, setFighter, settings, stageForm, stageFormTo, stageView } from '../sim/world.js';
import { updateArms, updateLegs } from '../sim/body.js';
import { TOUR_LEVELS } from '../modes/classic.js';
import { drawGround } from '../render/acts.js';
import { INK } from '../render/fighters.js';
import { hatOn } from '../render/hats.js';
import { itemIcon } from '../render/props.js';
import { drawBits, drawSwing, swingFill } from '../render/trail.js';
import { drawStick, pictureTo, silhouette, silhouetteTo, stepFlair } from '../render/figure.js';
import { backdrop, scoreboard } from '../render/view.js';
import { unlockState } from './unlocks.js';
import { $, bindTap, canvas, ctx } from './page.js';
import { challenger, hatFor, isOpen, lowQuality, openKeys, saveData, startDare, trailFor, wearer, wearerTo, writeSave } from './saves.js';
import { openScreen, refreshScreen, shown } from './rooms.js';

// The unlocks (M3-UNL-01, M2-COS-02): a tap on a hat puts it on or takes it off, a tap on somebody who is waiting starts the fight.
export function showUnlocks() {   // (exact name)
  const T = (id, t) => { const e = $(id); if (e) e.textContent = t; }, S = settings, wait = challenger(), who = wearer && isOpen(wearer) ? wearer : S.p1, own = (S.wear || {})[who], worn = own && isOpen(own) ? own : null, wears = u => (u.kind === 'trail' ? trailFor(u.f) === u.f : hatFor(who) === u.id), thing = u => u.kind === 'hat' || u.kind === 'trail';
  const row = (id, u) => { const q = unlockState(u, saveData, FIGHTER_KEYS), e = $('v-' + id), b = $('v-b-' + id), L = e && e.classList, on = thing(u) && wears(u); T('v-n-' + id, q.open || thing(u) ? u.name + (on ? ' (on)' : '') : '???'); T('v-h-' + id, q.open ? (u.kind === 'hat' ? 'Tap to put it on or take it off' : u.kind === 'trail' ? 'The colors of every swing. Tap for on or off' : u.kind === 'stage' ? 'Tap to see it among the stages' : FIGHTERS[u.id].desc) : wait === u.id ? 'Is waiting for you. Tap to fight!' : `${u.hint} (${u.any[0][1] === 'homerun' ? (q.have / 10).toFixed(0) + ' / ' + q.need / 10 + ' m' : u.any[0][0] === 'tour' && u.f ? (saveData.tour[u.f] ? 'so far: ' + TOUR_LEVELS[saveData.tour[u.f].diff - 1].name : 'not yet') : q.have + ' / ' + q.need})`);
    if (b && b.style) b.style.width = Math.round(100 * (q.open ? 1 : q.have / q.need)) + '%'; if (L) { L[q.open ? 'remove' : 'add']('out'); L[on || wait === u.id ? 'add' : 'remove']('cur'); } unlockPic('v-i-' + id, u, q.open); };
  UNLOCKS.filter(u => u.f === who).forEach((u, i) => row('own' + i, u)); UNLOCKS.filter(u => !u.f).forEach(u => row(u.id, u)); T('v-who', FIGHTERS[who].name); T('v-only', 'Only for ' + FIGHTERS[who].name);
  T('v-count', UNLOCKS.filter(u => isOpen(u.id)).length + ' of ' + UNLOCKS.length + ' open'); hatPic(who, worn || hatFor(who));
}
export function unlockPic(id, u, open) {
  const c = picTo(id, [u.id, open, settings.p1].join()); if (!c) return; const cv = $(id), W = cv.width, H = cv.height;
  if (u.kind === 'fighter') { const d = Object.assign(JSON.parse(PLAYER_INIT[0]), { x: 0, y: 0, facing: 1, onGround: true, wasGround: true, trail: [] }); setFighter(d, u.id); for (let i = 0; i < 40; i++) { updateArms(d); updateLegs(d); stepFlair([d]); } const k = H / 84, was = silhouette; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H); ctx.translate(W / 2, H * 0.5 + (d.s.ball ? -8 : 44) * k); ctx.scale(k, k); pictureTo(true); if (!open) silhouetteTo('#2d356b'); drawStick(d); silhouetteTo(was); pictureTo(false); ctx.restore(); c.drawImage(canvas, 0, 0, W, H, 0, 0, W, H); ctx.clearRect(0, 0, W, H); return; }
  if (u.kind === 'stage') { c.save(); c.translate(W / 2, H / 2); c.rotate(-0.08); c.lineJoin = 'round'; c.beginPath(); c.rect(-34, -26, 68, 52); c.strokeStyle = INK; c.lineWidth = 7; c.stroke(); c.fillStyle = open ? '#f6f0e0' : '#2d356b'; c.fill(); if (open) { c.fillStyle = '#9fb7e6'; for (const y of [-14, -2, 10]) c.fillRect(-28, y, 56, 3); c.fillStyle = '#ffb52e'; c.rotate(-0.7); c.fillRect(-4, -5, 34, 10); } c.restore(); return; }
  if (u.kind === 'trail') { swingPic(c, u.f, W / 2, H * 0.74, W * 0.4, open); return; }
  const k = u.f ? 1.28 : 1.5; c.save(); c.translate(W / 2, H * (u.f ? 0.92 : 0.86)); c.scale(k, k); c.lineJoin = 'round'; hatOn(c, u.id, { t: 9, ink: INK, sil: open ? null : '#2d356b', grow: 0 }, 16); c.restore();
}
function swingPic(c, f, x, y, r, open = true) {   // (exact name) M2-COS-02: a swing in the colours of f's own trail; open = false: only its outline
  const T = Array.from({ length: 10 }, (_, i) => { const a = Math.PI * (1.02 + 0.88 * i / 9); return { x: x + Math.cos(a) * r, y: y + Math.sin(a) * r * 0.9 }; }), S = TRAILS[f]; drawSwing(c, T, r * 0.52, open ? swingFill(c, T, S.body) : '#2d356b', open ? S.hot : '#2d356b'); if (open) drawBits(c, T, S, 9);
}
function hatPic(who, hat) {   // you, in your outfit, with the hat and the trail
  const set = trailFor(who), c = picTo('v-pic', [who, settings.alt1, hat, set].join()); if (!c) return; const cv = $('v-pic'), W = cv.width, H = cv.height, d = Object.assign(JSON.parse(PLAYER_INIT[0]), { x: 0, y: 0, facing: 1, onGround: true, wasGround: true, trail: [], alt: settings.alt1 || 0, hat }); setFighter(d, who); for (let i = 0; i < 40; i++) { updateArms(d); updateLegs(d); stepFlair([d]); }
  const k = H / 190; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H); ctx.translate(W / 2 - 6, H * 0.9 - 40 * k); ctx.scale(k, k); if (set) swingPic(ctx, set, 0, -2, 66); pictureTo(true); drawStick(d); pictureTo(false); ctx.restore(); c.drawImage(canvas, 0, 0, W, H, 0, 0, W, H); ctx.clearRect(0, 0, W, H);
}
export function wireUnlocks() {
  bindTap('h-unlocks', () => { wearerTo(null); openScreen('unlocks'); }); const whose = () => (wearer && isOpen(wearer) ? wearer : settings.p1), turn = d => { const K = openKeys(); wearerTo(K[(K.indexOf(whose()) + d + K.length) % K.length]); refreshScreen(); }, take = (k, f, id) => { const o = settings[k] = Object.assign({}, settings[k]); if (o[f] === id) delete o[f]; else o[f] = id; if (!Object.keys(o).length) delete settings[k]; }; bindTap('v-prev', () => turn(-1)); bindTap('v-next', () => turn(1));
  for (const i of [0, 1, 2]) bindTap('v-own' + i, () => { const f = whose(), u = UNLOCKS.filter(q => q.f === f)[i]; if (!u || !isOpen(u.id)) return; take(u.kind === 'trail' ? 'trail' : 'wear', f, u.id); refreshScreen(); }); bindTap('v-back', () => openScreen('records')); bindTap('o-dare', () => { const id = challenger(); if (id) startDare(id); });
  UNLOCKS.filter(u => !u.f).forEach(u => bindTap('v-' + u.id, () => { if (u.kind === 'fighter') { if (challenger() === u.id) startDare(u.id); return; } if (!isOpen(u.id)) return; if (u.kind === 'stage') { delete settings.rndStage; settings.stage = u.id; openScreen('stages'); return; } const own = (settings.wear || {})[whose()]; if (own) take('wear', whose(), own); if (settings.hat === u.id && !own) delete settings.hat; else settings.hat = u.id; refreshScreen(); }));
  bindTap('n-open', () => { if (saveData.openAll || !confirm('Open every fighter, stage and hat at once? This cannot be taken back.')) return; saveData.openAll = true; writeSave(); refreshScreen(); });
}
export function itemWord(k) { return { off: 'Off', verylow: 'Very rarely', low: 'Rarely', medium: 'Sometimes', high: 'Often', veryhigh: 'Very often' }[k] || 'Off'; }
// Pictures: the fighters are drawn by the game itself on its own canvas and copied over, all within one frame.
export function picTo(id, key) { const cv = $(id), c = cv && cv.getContext && shown[id] !== key ? cv.getContext('2d') : null; if (!c || !c.clearRect) return null; shown[id] = key; c.clearRect(0, 0, cv.width, cv.height); return c; }
export function fighterPic(id, f, alt, slot, bust) {
  const c = picTo(id, [f, alt, slot].join()); if (!c) return; const cv = $(id), W = cv.width, H = cv.height;
  if (!FIGHTERS[f]) { c.font = '800 ' + Math.round(H * 0.62) + 'px ' + HUD_FACE; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = f === '+' ? '#7d87bd' : '#ffd23f'; c.fillText(f, W / 2, H * 0.52); return; }
  const d = Object.assign(JSON.parse(PLAYER_INIT[slot]), { x: 0, y: 0, facing: 1, onGround: true, wasGround: true, trail: [], alt }); setFighter(d, f); for (let i = 0; i < 40; i++) { updateArms(d); updateLegs(d); stepFlair([d]); }
  const k = bust ? H / 78 : H / 168; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H); ctx.translate(W / 2 - (bust ? 0 : 6), bust ? (d.s.ball ? H * 0.5 - 8 * k : H * 0.5 + 44 * k) : H * 0.84 - 40 * k); ctx.scale(k, k); pictureTo(true); drawStick(d); pictureTo(false); ctx.restore(); c.drawImage(canvas, 0, 0, W, H, 0, 0, W, H); ctx.clearRect(0, 0, W, H);
}
export function itemPic(k) { const c = picTo('i-i-' + k, k); if (!c) return; const r = ITEM_TYPES[k].r, z = 1.35 * Math.min(1, 15 / r); c.save(); c.scale(z, z); itemIcon(c, k, 48 / z, 37 / z, r, 0.4, INK); c.restore(); }
export function stagePic(id, keys) {   // one stage per call (a new 3D scene takes a moment to build); false = all are there
  const k = keys.find(q => shown[id + q] !== stageLook()), c = k && picTo(id + k, stageLook()); if (!c) return false; if (id !== 'g-i-' && shown['g-i-' + k] === stageLook()) { c.drawImage($('g-i-' + k), 0, 0); return true; } const keep = [currentStage, platforms, stageForm], W = 320, H = 180, bg = $('bg'); currentStageTo(k); platformsTo(getPlatforms()); const V = stageView(), h = Math.max(V.h * 0.86, V.w * 0.8 * H / W), view = { x: V.x + V.w / 2, y: platforms[0].y - h * 0.16, h };
  const on = !!backdrop && backdrop.ok() && !settings.flatStage && !lowQuality() && backdrop.draw({ key: k, w: platforms[0].w, cssW: W, cssH: H, scale: 1, view, time: 4, wind: 0, spin: 0.6, excite: 0, pulse: 0, form: 'base', formK: 0, formLift: { fire: 0, grass: 0, rock: 0, water: 0 }, platforms, lights: [], mf: 0, hazards: false, BALL: STAGES.craneyard.ball, gust: 0, warn: false, look: settings.look || 'anime', focus: { x: 0.5, y: 0.5 }, lines: 0, punch: 0, impact: 0, props: [], figures: [], shadows: true, board: k === 'arena' ? scoreboard(true) : null });
  if (on) c.drawImage(bg, 0, 0, bg.width, bg.height, 0, 0, W, H);
  else { const s = H / h; c.fillStyle = '#1a1a2e'; c.fillRect(0, 0, W, H); c.save(); c.translate(W / 2 - view.x * s, H / 2 - view.y * s); c.scale(s, s); drawGround(c, platforms, '#1a1a2e', ['#8d93b5', '#c9d2e8', '#8d93b5']); c.restore(); }
  currentStageTo(keep[0]); platformsTo(keep[1]); stageFormTo(keep[2]); return true;
}
export function unlockShots() {   // (exact name) once per frame on the page of the unlocks: a photograph of every stage that is open, one after the other; true = a 3D scene has been built for it
  const L = UNLOCKS.filter(u => u.kind === 'stage' && isOpen(u.id)).map(u => u.id), k = L.find(q => shown['v-i-' + q] !== 'shot ' + stageLook()); if (!k) return false; const made = shown['g-i-' + k] !== stageLook() && stagePic('g-i-', [k]), c = shown['g-i-' + k] === stageLook() ? picTo('v-i-' + k, 'shot ' + stageLook()) : null; if (!c) return made;
  c.save(); c.translate(48, 48); c.rotate(-0.08); c.fillStyle = INK; c.fillRect(-46, -30, 92, 62); c.fillStyle = '#fff'; c.fillRect(-43, -27, 86, 56); c.drawImage($('g-i-' + k), -40, -24, 80, 45); c.restore(); return made;
}
export function stageLook() { return [settings.look, settings.flatStage, lowQuality()].join(); }
