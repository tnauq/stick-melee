// What a match throws off for the eye: sparks, blood, flashes, shakes; and presentEvents, which turns what the simulation says into sight and sound.
import { Math } from '../sim/exact.js';
import { WORLD_H, WORLD_W } from '../data/const.js';
import { FIGHTERS } from '../data/fighters.js';
import { BLOOD_COLORS, BLOOD_DARK, FX_KINDS, MAX_DECALS } from '../data/fx.js';
import { HUD_FACE } from '../data/hud.js';
import { ITEM_KINDS } from '../data/item-kinds.js';
import { ITEM_BLINK, ITEM_LIFE, ITEM_TYPES } from '../data/items.js';
import { frame, gameMode, items, platforms, PLAYER_INIT, players, projectiles, setFighter, settings, simEvents, simEventsTo } from '../sim/world.js';
import { updateArms, updateLegs } from '../sim/body.js';
import { holdsTool } from '../sim/things.js';
import { MUSIC, say, SFX } from '../audio/sound.js';
import { drawBurst, INK } from './fighters.js';
import { crackLines, SKY, skyAt } from './sky.js';
import { drawStick, flairOf, pictureTo, puff, stepFlair } from './figure.js';
import { resetFollow, scenery, viewCamera } from './view.js';
import { $, canvas, cssH, cssW, ctx, dpr } from '../ui/page.js';
import { net, PRESENT } from '../ui/now.js';
import { flashMode, lowQuality, saveData, writeSave } from '../ui/saves.js';

export let particles = [];
export function particlesTo(v) { return (particles = v); }
export let shake = 0;
export function shakeTo(v) { return (shake = v); }
let fxSeed = 0x9e3779b9;
export function fxRandom() { fxSeed = (fxSeed * 1664525 + 1013904223) >>> 0; return fxSeed / 4294967296; }
function spawnParticles(x, y, n, dir = 0, palette = null) {
  if (lowQuality()) n = Math.ceil(n * 0.25);   // M3-ART-04a: particles x 0.25
  for (let i = 0; i < n; i++) {
    const spread = (fxRandom() - 0.5) * 10;
    particles.push({
      x, y,
      vx: spread + dir * 4 + (fxRandom() - 0.5) * 3,
      vy: (fxRandom() - 0.5) * 8 - 3,
      life: 14 + fxRandom() * 10,
      color: palette ? palette[Math.floor(fxRandom() * palette.length)] : (fxRandom() > 0.6 ? '#fff' : (fxRandom() > 0.5 ? '#ff0' : '#f80'))
    });
  }
}
export let effects = [];
export function effectsTo(v) { return (effects = v); }
// Blood: droplets fly with the hit, splat onto platform tops and stay there until the match resets.
export let blood = [], decals = [];
export function bloodTo(v) { return (blood = v); }
export function decalsTo(v) { return (decals = v); }
function spawnBlood(x, y, n, dx, dy, power) {
  if (!settings.blood || lowQuality()) return;   // M3-ART-04a: no blood in low quality
  const C = settings.bloodHue === 'dark' ? BLOOD_DARK : BLOOD_COLORS;   // M3-A11Y-01b
  for (let i = 0; i < n; i++) {
    const sp = power * (0.35 + fxRandom() * 0.9);
    blood.push({ x: x + (fxRandom() - 0.5) * 10, y: y + (fxRandom() - 0.5) * 10,
      vx: dx * sp + (fxRandom() - 0.5) * 4, vy: dy * sp - fxRandom() * 3,
      r: 1.4 + fxRandom() * 2.2, c: C[Math.floor(fxRandom() * C.length)] });
  }
}
function updateBlood() {
  for (let i = blood.length - 1; i >= 0; i--) {
    const b = blood[i], py = b.y;
    b.vy += 0.45; b.vx *= 0.99; b.x += b.vx; b.y += b.vy;
    let landed = false;
    for (const plat of platforms) {
      if (py <= plat.y && b.y >= plat.y && b.x >= plat.x && b.x <= plat.x + plat.w) {
        decals.push({ x: b.x, y: plat.y, w: b.r * (1.4 + fxRandom() * 2) * (1 + Math.min(2, Math.abs(b.vx) * 0.12)), h: b.r * 0.5 + fxRandom() * 0.6, c: b.c });
        if (decals.length > MAX_DECALS) decals.shift();
        landed = true; break;
      }
    }
    if (landed || b.y > WORLD_H + 300 || b.x < -400 || b.x > WORLD_W + 400) blood.splice(i, 1);
  }
}
export function drawBlood() {
  for (const d of decals) { ctx.fillStyle = d.c; ctx.beginPath(); ctx.ellipse(d.x, d.y + 0.5, d.w, d.h, 0, 0, Math.PI * 2); ctx.fill(); }
  for (const b of blood) { ctx.fillStyle = b.c; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill(); }
}
// KO: blast from the point where the player left the screen, white flash, big shake, brief slow motion.
export let screenFlash = 0, impactT = 0, lastFlashF = -999;   // lastFlashF: the frame of the last full-screen flash (M3-A11Y-02a)
export function screenFlashTo(v) { return (screenFlash = v); }
export function impactTTo(v) { return (impactT = v); }
function dmgNumbersOn() { return settings.dmgNumbers === true || (settings.dmgNumbers !== false && gameMode === 'training'); }   // M3-HUD-01a (exact name): absent = in training only (the default), true = every mode, false = never
const echoes = new WeakMap();   // (exact name) an event of an online match -> what it started: the volumes of a sound, or a flash on the screen
export function takeBack(L) { for (const [type, args] of L) { const w = echoes.get(args); if (!w) continue; echoes.delete(args); if (type === 'sfx') SFX.cut(w); else effects = effects.filter(e => e !== w); } }   // (exact name) it was only guessed
export function freshSight() { resetFollow(); snapped = null; snapDue = false; shake = 0; particles = []; effects = []; blood = []; decals = []; screenFlash = 0; }   // (exact name) a match begins: nothing is left of the pictures of the one before
export function presentEvents() {
  const ev = simEvents; simEventsTo([]);
  if (!PRESENT.on) return;
  if (ev.some(e => e[0] === 'age')) { particles = particles.filter(pt => { pt.x += pt.vx; pt.y += pt.vy; return --pt.life > 0; }); effects = effects.filter(e => ++e.t < e.dur); effects.forEach(e => { if (e.doll) stepSky(e); }); if (shake > 0) shake--; if (screenFlash > 0) screenFlash--; if (impactT > 0) impactT--; updateBlood(); players.forEach(q => { if (q.hudShake > 0) q.hudShake--; }); }   // M4-DET-02d: presentation ages its own lists once per full sim update, before this update's new events
  for (const [type, args] of ev) {
    if (PRESENT.mute && (type === 'sfx' || type === 'say' || (type === 'music' && args[0] !== 'tick'))) continue;   // M5-SOC-01: a GIF is made faster or slower than life
    if (type === 'sfx') { if (net.live) echoes.set(args, SFX.hold(() => SFX[args[0]](...args.slice(1)))); else SFX[args[0]](...args.slice(1)); }
    else if (type === 'music') MUSIC[args[0]](...args.slice(1));
    else if (type === 'say') say(args[0]);   // M3-AUD-03
    else if (type === 'lesson') { if (!saveData.learned[args[0]]) { saveData.learned[args[0]] = 1; writeSave(); } }   // M3-UI-06
    else if (type === 'dmgnum') { if (dmgNumbersOn() && args[2] > 0) effects.push({ kind: 'dmgnum', x: args[0], y: args[1], t: 0, dur: 45, v: args[2], color: '#ffffff' }); }   // M3-HUD-01a
    else if (type === 'particles') spawnParticles(...args);
    else if (type === 'blood') spawnBlood(...args);
    else if (type === 'shake') shake = Math.max(shake, args[0]);   // M4-DET-02a
    else if (type === 'hudshake') players[args[0]].hudShake = args[1];   // M4-DET-02f
    else if (type === 'hud') players.forEach(q => { const s0 = q.hpShown || 0; if (q.hp <= s0) { q.hpShown = q.hp; q.hpTarget = q.hp; } else { if (q.hpTarget !== q.hp) { q.hpRoll = (q.hp - s0) / 6; q.hpTarget = q.hp; } q.hpShown = Math.min(q.hp, s0 + q.hpRoll); } });   // M4-DET-02f: the HUD percent roll-up
    else if (type === 'flash') { const fm = flashMode(), ok = fm !== 'off' && !(fm === 'reduced' && frame - lastFlashF < 20); if (args[0] === 'screen') screenFlash = ok ? 12 : 0; else if (ok) { impactT = 2; scenery.cut = 4; } if (ok) lastFlashF = frame; }   // M4-DET-02e: full-screen flashes are presentation (M3-A11Y-02a rules)
    else if (type === 'photo') { snapDue = true; screenFlash = flashMode() === 'off' ? 0 : 9; SFX.twinkle(); }
    else if (type === 'use') { const q = players[args[0]]; if (args[1] === 'mixtape') flairOf(q).star = true; const food = !!ITEM_TYPES[args[1]].heal; for (let i = 0; i < 14; i++) particles.push({ x: q.x + (fxRandom() - 0.5) * 30, y: q.y + 20 - fxRandom() * 60, vx: (fxRandom() - 0.5) * 2, vy: -1 - fxRandom() * 2.4, life: 24 + fxRandom() * 16, color: food ? '#5dff9a' : ['#ffd23f', '#ff4f8b', '#2de2ff'][i % 3] }); }
    else if (type === 'fx' && args[0] === 'puff') { const r = args[3].r; for (let i = 0; i < 9; i++) { const a = i * 2.4 + 0.3, d = r * (i ? 0.62 : 0); puff(args[1] + Math.cos(a) * d * 0.5, args[2] + Math.sin(a) * d * 0.4, r * (i ? 0.4 + 0.1 * (i % 3) : 0.62), Math.cos(a) * r * 0.05, Math.sin(a) * r * 0.035 - 0.4, args[3].dur + i, 0); } }   // M2-FTR-SHADE: a cloud
    else if (type === 'fx') { const e = Object.assign({ kind: args[0], x: args[1], y: args[2], t: 0 }, FX_KINDS[args[0]], args[3] || {}); effects.push(e); if (net.live) echoes.set(args, e); if (SKY[e.ko] && e.who) toSky(e); }   // M3-ART-02a
  }
}
export let snapDue = false, snapped = null;   // a camera has flashed: the next picture is kept for the results
export function keepSnap(c, cam) {   // (exact name) called with the finished picture: whoever took it and whoever stood in front, both layers, small
  snapDue = false; const el = document.createElement && document.createElement('canvas'), g = el && el.getContext ? el.getContext('2d') : null; if (!g || !g.drawImage) return; el.width = 320; el.height = 180; const L0 = players.filter(p => p.stocks > 0), mid = f => L0.reduce((n, p) => n + f(p), 0) / (L0.length || 1), far = Math.max(...L0.map(p => Math.abs(p.x - mid(q => q.x)))) * 2 + 260, k = Math.min(canvas.width / 320, canvas.height / 180, far * cam.s * dpr / 320), sx = Math.max(0, Math.min(canvas.width - 320 * k, (mid(p => p.x) * cam.s + cam.ox) * dpr - 160 * k)), sy = Math.max(0, Math.min(canvas.height - 180 * k, (mid(p => p.y) * cam.s + cam.oy) * dpr - 104 * k)), bg = $('bg'); for (const L of [bg, c]) if (L && L.width) { const z = L.width / canvas.width; g.drawImage(L, sx * z, sy * z, 320 * k * z, 180 * k * z, 0, 0, 320, 180); } snapped = el;
}
function toSky(e) {   // (exact name) M3-ART-03b: whoever leaves over the top tumbles into the sky or against the glass: his figure, and where on the screen he went over the edge
  const [id, f, alt, hat, lead] = e.who, cam = viewCamera(), d = Object.assign(JSON.parse(PLAYER_INIT[id] || PLAYER_INIT[0]), { id, x: 0, y: 0, facing: 1, onGround: false, wasGround: false, hitstun: 99, tumble: true, trail: [], alt, hat }, lead === undefined ? {} : { lead }); if (!FIGHTERS[f]) return; setFighter(d, f);
  e.doll = d; e.dur = SKY[e.ko]; e.sx = e.x * cam.s + cam.ox; if (e.ko === 'star') SFX.fall();
}
function stepSky(e) { const d = e.doll, flat = e.ko === 'screen' && e.t >= SKY.thud; d.animT++; d.hitstun = 99; d.tumble = !flat; updateArms(d); updateLegs(d); stepFlair([d]); if (flat) { d.arm = { nS: 128, nE: 12, fS: -128, fE: -12 }; d.leg = { nH: 40, nK: 6, fH: -40, fK: -6, drop: 0 }; } if (e.ko === 'star' && e.t === SKY.ping) SFX.twinkle(); if (e.ko === 'screen' && e.t === SKY.thud) { SFX.glass(); shake = Math.max(shake, 14); } }
export function drawSky(kind) {   // (exact name) star: behind everybody, small; screen: in front of them, large
  for (const e of effects) {
    if (!e.doll || e.ko !== kind) continue; const q = skyAt(e.ko, e.t, cssW, cssH, e.sx), k = q.h * cssH / 128; ctx.save(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (q.crack > 0) { ctx.save(); ctx.globalAlpha = 0.9 * q.crack; ctx.strokeStyle = '#ffffff'; ctx.lineJoin = 'round'; for (const [a, l, b] of crackLines()) { const L = l * cssH * 0.66; ctx.lineWidth = Math.max(1.5, cssH * 0.005); ctx.beginPath(); ctx.moveTo(q.x + Math.cos(a) * L * 0.2, q.y + Math.sin(a) * L * 0.2); ctx.lineTo(q.x + Math.cos(a + b * 0.3) * L * 0.6, q.y + Math.sin(a + b * 0.3) * L * 0.6); ctx.lineTo(q.x + Math.cos(a) * L, q.y + Math.sin(a) * L); ctx.stroke(); } ctx.restore(); }
    if (k > 0 && q.a > 0.02) { ctx.save(); ctx.globalAlpha = q.a; ctx.translate(q.x, q.y); ctx.rotate(q.turn); ctx.scale(k * q.wide, k * q.tall); ctx.translate(0, 22); pictureTo(true); drawStick(e.doll); pictureTo(false); ctx.restore(); }
    if (q.star > 0) { const r = cssH * 0.075 * (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, 1.25 - q.star))) * (flashMode() === 'normal' ? 1 : 0.7); drawStar(q.x, q.y, r, (1 - q.star) * 0.5, '#ffffff', Math.min(1, q.star * 1.6)); drawStar(q.x, q.y, r * 0.55, Math.PI / 4, e.color, Math.min(1, q.star * 1.4)); }
    ctx.restore();
  }
}
export function drawShots() {   // the slingshot's pebbles and the plush dragon's flames
  projectiles.forEach(q => { if (q.kind === 'pebble') { ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.life * 0.4); ctx.beginPath(); for (const [i, r] of [6, 5, 6.4, 4.8, 5.8].entries()) { const a = i / 5 * 6.283; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke(); ctx.fillStyle = '#b9b3a4'; ctx.fill(); ctx.restore(); }
    else if (q.kind === 'flame') { ctx.save(); ctx.translate(q.x, q.y); ctx.scale(Math.sign(q.vx) || 1, 1); for (const [k, c] of [[1.25, INK], [1.05, '#ff6a1e'], [0.66, '#ffd23f'], [0.32, '#fff7d6']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(11 * k, 0); ctx.quadraticCurveTo(4 * k, -11 * k, -8 * k, -8 * k); ctx.lineTo(-13 * k, -2 * k - (q.life % 6)); ctx.lineTo(-20 * k, 0); ctx.lineTo(-13 * k, 3 * k); ctx.lineTo(-8 * k, 8 * k); ctx.quadraticCurveTo(4 * k, 11 * k, 11 * k, 0); ctx.fill(); } ctx.restore(); } });
}
export function shownProps() {   // every item to draw: lying, falling, held, thrown (blinking ones skip frames)
  const L = [], add = (type, x, y, state, vx, seed) => L.push({ type, x, y, r: ITEM_TYPES[type].r, base: ITEM_TYPES[type].r, state, vx, seed }), s = q => Math.abs(q.x * 0.13) % 6;
  items.forEach((it, i) => { if (it.holder < 0 && !it.live && it.timer > ITEM_LIFE - ITEM_BLINK && Math.floor(it.timer / 4) % 2) return; if (it.holder >= 0 && players[it.holder] && holdsTool(players[it.holder])) return;   // a tool is drawn in the fighter's hand
    const h = it.holder >= 0 && players[it.holder]; add(it.type, h ? h.x + h.facing * 17 : it.x, h ? h.y - 8 : it.y, h ? 'held' : it.live ? 'live' : it.state, h ? h.facing : it.face || 0, i * 1.7); if (it.live && it.type === 'tramp') L[L.length - 1].r *= 1 + 2.1 * Math.min(1, it.age / 8) * (it.glove > 0 ? 1 - 0.1 * Math.sin(it.glove) : 1) * (ITEM_KINDS.tramp.life - it.age < 90 && it.age % 12 < 4 ? 0.9 : 1); });
  projectiles.forEach(q => { if (q.item) { add(q.item, q.x, q.y, 'thrown', q.vx, 0); if (q.hopper) L[L.length - 1].r = q.r; } }); return L;   // the duck grows
}
export function drawStar(x, y, r, rot, color, alpha) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) { const rr = i % 2 === 0 ? r : r * 0.28, a = i * Math.PI / 4; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  ctx.closePath(); ctx.fill(); ctx.restore();
}
export function edgeBlast(e) {   // a KO blast starts at the edge of the picture, whatever the camera shows: slide it out along its own direction
  const cam = viewCamera(), dx = -Math.cos(e.ang), dy = -Math.sin(e.ang), x0 = -cam.ox / cam.s, y0 = -cam.oy / cam.s, x1 = x0 + cssW / cam.s, y1 = y0 + cssH / cam.s;
  const t = Math.min(dx > 0 ? (x1 - e.x) / dx : dx < 0 ? (x0 - e.x) / dx : Infinity, dy > 0 ? (y1 - e.y) / dy : dy < 0 ? (y0 - e.y) / dy : Infinity);
  return t > 0 && t < 4000 ? Object.assign({}, e, { x: e.x + dx * t, y: e.y + dy * t }) : e;
}
export function drawEffects() {
  drawSky('star');
  for (const q of effects) {
    if (q.doll) continue; const e = q.kind === 'koblast' ? edgeBlast(q) : q, f = e.t / e.dur, al = 1 - f;
    ctx.save(); ctx.globalAlpha = al; ctx.strokeStyle = e.color; ctx.fillStyle = e.color;
    if (e.kind === 'dmgnum') { const s = Math.round(e.v) + '%', y = e.y - 40 * f; ctx.font = 'bold 26px ' + HUD_FACE; ctx.textAlign = 'center'; ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.strokeText(s, e.x, y); ctx.fillText(s, e.x, y); }   // M3-HUD-01a: rises 40 units and fades over its 45 updates
    else if (e.kind === 'ring') { ctx.lineWidth = 4 * al + 1; ctx.beginPath(); ctx.arc(e.x, e.y, 6 + e.r * f, 0, Math.PI * 2); ctx.stroke(); }
    else if (e.kind === 'shock') { ctx.lineWidth = 4 * al + 1; ctx.beginPath(); ctx.ellipse(e.x, e.y, 10 + e.r * f, (10 + e.r * f) * 0.22, 0, 0, Math.PI * 2); ctx.stroke(); }
    else if (e.kind === 'streak') { ctx.lineWidth = 3; for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(e.x - e.dir * 20, e.y + i * 14); ctx.lineTo(e.x - e.dir * (50 + 30 * f), e.y + i * 14); ctx.stroke(); } }
    else if (e.kind === 'koblast') {
      ctx.globalCompositeOperation = 'lighter';   // a fan of tapered light beams from the edge the fighter crossed
      for (let i = -3; i <= 3; i++) {
        const a = e.ang + i * 0.17 + Math.sin(e.x + i * 9) * 0.04, len = (i % 2 ? 420 : 760) * Math.min(1, f * 3.2 + 0.15), wd = (i % 2 ? 18 : 34) * al, c = Math.cos(a), n = Math.sin(a);
        ctx.globalAlpha = al * (i % 2 ? 0.55 : 0.8); ctx.fillStyle = i % 2 ? '#fff' : e.color;
        ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo(e.x + c * len * 0.3 - n * wd, e.y + n * len * 0.3 + c * wd); ctx.lineTo(e.x + c * len, e.y + n * len); ctx.lineTo(e.x + c * len * 0.3 + n * wd, e.y + n * len * 0.3 - c * wd); ctx.closePath(); ctx.fill();
      }
      ctx.globalAlpha = al; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(e.x, e.y, 26 * al + 6, 0, Math.PI * 2); ctx.fill();
    }
    else if (e.kind === 'boom') {
      const k = Math.sqrt(f), R = e.r; ctx.globalAlpha = 1;
      if (f < 0.42) { drawBurst(ctx, e.x, e.y, R * (0.55 + 0.75 * k), Math.floor(e.x) % 91, '#ff5a1e', INK, 1 - f); drawBurst(ctx, e.x, e.y, R * (0.4 + 0.45 * k), Math.floor(e.y) % 83, '#ffd23f', INK, 1 - f); }
      ctx.globalAlpha = al; ctx.strokeStyle = '#fff'; for (const o of [0.7, 1, 1.25]) { ctx.lineWidth = 7 * al; ctx.beginPath(); ctx.arc(e.x, e.y, R * o * k * 1.25, 0, Math.PI * 2); ctx.stroke(); }
      if (e.t === 1 && !e.smoked) { e.smoked = true; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; puff(e.x + Math.cos(a) * R * 0.35, e.y + Math.sin(a) * R * 0.3, 12 + (i * 7) % 11, Math.cos(a) * (3 + i % 3), Math.sin(a) * (2.4 + i % 2), 34 + (i * 5) % 14, i % 3 ? 1 : 0); } }
    }
    else if (e.kind === 'clank') { ctx.lineWidth = 3; const len = 6 + e.r * f; for (const ang of [Math.PI/4, 3*Math.PI/4]) { ctx.beginPath(); ctx.moveTo(e.x - Math.cos(ang)*len, e.y - Math.sin(ang)*len); ctx.lineTo(e.x + Math.cos(ang)*len, e.y + Math.sin(ang)*len); ctx.stroke(); } }
    else if (e.kind === 'ripple') { ctx.lineWidth = 2; const r1 = e.r * (0.9 + 0.4 * f); ctx.beginPath(); ctx.arc(e.x, e.y, r1, 0, Math.PI*2); ctx.stroke(); ctx.beginPath(); ctx.arc(e.x, e.y, r1*0.8, 0, Math.PI*2); ctx.stroke(); }
    else if (e.kind === 'rays') { if (!lowQuality() && e.t < 9) drawBurst(ctx, e.x, e.y, (34 + e.r * 0.5) * (0.7 + 0.5 * f), Math.floor(e.x + e.y) % 97, '#ffd23f', INK, 1); ctx.lineWidth = 3; for (let i = 0; i < 8; i++) { const ang = i * Math.PI/4; const r0 = 20, r1 = 30 + e.r * f; ctx.beginPath(); ctx.moveTo(e.x + Math.cos(ang)*r0, e.y + Math.sin(ang)*r0); ctx.lineTo(e.x + Math.cos(ang)*r1, e.y + Math.sin(ang)*r1); ctx.stroke(); } }
    else if (e.kind === 'star') { if (!lowQuality() && e.t < 6) drawBurst(ctx, e.x, e.y, 13 + e.r * 0.55 * (0.7 + f), Math.floor(e.x * 3 + e.y) % 89, '#ff9a2e', INK, 1); ctx.lineWidth = 2; const len = e.r * (0.6 + 0.4 * f); for (let i = 0; i < 4; i++) { const ang = i * Math.PI/4; ctx.beginPath(); ctx.moveTo(e.x - Math.cos(ang)*len, e.y - Math.sin(ang)*len); ctx.lineTo(e.x + Math.cos(ang)*len, e.y + Math.sin(ang)*len); ctx.stroke(); } }
    else if (e.kind === 'vstreak') { ctx.lineWidth = 3; for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(e.x + i * 10, e.y - 10); ctx.lineTo(e.x + i * 10, e.y - 40 - 20 * f); ctx.stroke(); } }
    ctx.restore();
  }
}
