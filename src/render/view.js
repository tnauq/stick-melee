// Where the eye stands: canvas size, camera, the 3D stage behind the match, signs and pointers over it.
import { Math } from '../sim/exact.js';
import { attacks } from '../data/attacks.js';
import { FIGHTERS } from '../data/fighters.js';
import { HUD_FACE } from '../data/hud.js';
import { STAGES } from '../data/stages.js';
import { hasSpecial } from '../sim/rules.js';
import { layText } from '../sim/plan.js';
import { arenaWarn } from '../sim/stage.js';
import { countdown, currentStage, currentStageTo, formsOn, gameMode, getPlatforms, isTwoP, mains, matchFrames, matchState, platforms, platformsTo, PLAYER_INIT, players, projectiles, rules, setFighter, settings, solo, stageForm, stageView } from '../sim/world.js';
import { atkData, updateArms, updateLegs } from '../sim/body.js';
import { capsOn, lavaClock, lavaOn } from '../sim/ground.js';
import { pickAlts } from '../sim/match.js';
import { sceneView } from '../modes/boss.js';
import { createBackdrop } from './backdrop.js';
import { bossPose, entrancePose } from './boss.js';
import { fitHeight, followStep, followTarget } from './camera.js';
import { INK } from './fighters.js';
import { linColor } from './mesh.js';
import { itemPose } from './props.js';
import { giantPose } from './wood.js';
import { drawStick, drawTrail, puffsTo, unseen } from './figure.js';
import { edgeBlast, effects, shownProps } from './effects.js';
import { roundAt } from '../ui/start.js';
import { canvas, cssH, cssHTo, cssW, cssWTo, ctx, dpr, dprTo, isTouch } from '../ui/page.js';
import { cinema, entrance, screen } from '../ui/now.js';
import { flashMode, hatFor, lowQuality, trailFor } from '../ui/saves.js';
import { START_Y, startCamera, startT } from '../ui/opening.js';
import { refreshMenu } from '../ui/menu.js';
import { matchSlots, soloView } from '../ui/flow.js';
import { photo } from '../ui/photo.js';
import { buildCamera } from '../ui/builder.js';

let filmSize = null;   // M5-SOC-01: while a clip is made the game is drawn at the clip's size { w, h, dpr }, and shown as large as the window lets it
export function filmSizeTo(v) { if (filmSize === v) return; filmSize = v; resize(); resetFollow(); }
export function resize() {
  const vv = window.visualViewport, W = vv ? vv.width : window.innerWidth, H = vv ? vv.height : window.innerHeight, F = filmSize;
  cssWTo(F ? F.w : W);
  cssHTo(F ? F.h : H);
  dprTo(F ? F.dpr : Math.min(window.devicePixelRatio || 1, lowQuality() ? 1 : 2));   // M3-ART-04a: dpr capped at 1 in low quality
  canvas.width = Math.round(cssW * dpr);
  canvas.height = Math.round(cssH * dpr);
  for (const e of [canvas, document.getElementById('bg')]) if (e) { const k = F ? Math.min(W / cssW, H / cssH) : 1; e.style.width = cssW * k + 'px'; e.style.height = cssH * k + 'px'; e.style.left = (W - cssW * k) / 2 + 'px'; e.style.top = (H - cssH * k) / 2 + 'px'; }   // both layers: 100vh counts what a phone's browser bars cover, and the 3D stage slipped out from under the fighters
}
function getCamera() {
  const V = stageView(), s = Math.min(cssW / V.w, cssH / V.h);   // M2-STG-00e
  const ox = (cssW - V.w * s) / 2 - V.x * s;
  const oy = (cssH - V.h * s) / 2 - V.y * s;
  return { s, ox, oy };
}
// The sim never reads anything below. src/render/: mesh.js (shapes), scenes.js (one scene per stage), backdrop.js (WebGL2), camera.js.
export const backdrop = createBackdrop(document.getElementById('bg'));   // null without WebGL2: the flat stage is drawn as before
export const scenery = { t: 0, last: 0, shown: false, scale: 1, q: { i: 0, buf: [], done: false }, wind: 0, gust: 0, spin: 0, excite: 0, cut: 0, cutAt: 2, punch: 0, lines: 0, focus: { x: 0.5, y: 0.5 }, formK: 0, lift: { fire: 0, grass: 0, rock: 0, water: 0 }, board: null, boardKey: '' };
export const follow = { x: 800, y: 457.5, h: 675, vx: 0, vy: 0, vh: 0 };
export function resetFollow() { puffsTo([]); const V = stageView(); Object.assign(follow, { x: V.x + V.w / 2, y: V.y + V.h / 2, h: fitHeight(V, cssW / cssH), vx: 0, vy: 0, vh: 0 }); }
export function stepFollow() { if (scenery.cut > 0) scenery.cut--; if (entrance) { const q = sceneView(entrance.t, platforms[0]); Object.assign(follow, { x: q.x, y: q.y, h: Math.max(q.h, q.w / (cssW / cssH)), vx: 0, vy: 0, vh: 0 }); return; } const own = soloView(); if (own) { const k = own.k || 0.3; follow.x += (own.x - follow.x) * k; follow.y += (own.y - follow.y) * k; follow.h += (Math.max(own.h, (own.w || 0) / (cssW / cssH)) - follow.h) * 0.1; follow.vx = follow.vy = follow.vh = 0; return; }   // once per update: every living fighter, and the spot of a fresh KO, stay in view
  const boxes = players.filter(p => p.stocks > 0).map(p => ({ x0: p.x - 25, x1: p.x + 25, y0: p.y - 85, y1: p.y + 40 }));
  effects.forEach(e => { if (e.kind === 'koblast') boxes.push({ x0: e.x, x1: e.x, y0: e.y, y1: e.y }); });
  followStep(follow, followTarget(boxes, stageView(), cssW / cssH));
}
export function viewCamera() {   // the 2D transform of this frame: { s, ox, oy } as getCamera()
  if (matchState === 'menu') return screen === 'start' ? startCamera() : screen === 'build' ? buildCamera() : menuCamera();
  if (photo.on || (cinema.on && cinema.cam)) { const C = photo.on ? photo.cam : cinema.cam, s = cssH / C.h; return { s, ox: cssW / 2 - C.x * s, oy: cssH / 2 - C.y * s }; }   // M3-REP-02: the free camera of a replay
  if ((settings.fixedCam || (gameMode === 'versus' && hasSpecial(rules, 'fixed'))) && !soloView()) return getCamera();
  const s = cssH / follow.h; return { s, ox: cssW / 2 - follow.x * s, oy: cssH / 2 - follow.y * s };
}
// Draws the 3D stage for this frame's camera and shake; returns false when it is off or cannot run.
export function drawSign(x, y, dir, t) {   // (exact name) M3-ART-07: a warning sign: blinks 8 on / 8 off, steady with reduced flashes (M3-A11Y-02); dir = the way it blows or swings
  if (flashMode() === 'normal' && Math.floor(Math.max(0, t) / 8) % 2 === 1) return; ctx.save(); ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(x, y - 47); ctx.lineTo(x + 29, y + 6); ctx.lineTo(x - 29, y + 6); ctx.closePath(); ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.stroke(); ctx.fillStyle = INK; ctx.fill(); ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 3.5; ctx.stroke();
  if (dir) for (const k of [0, 1]) { const a = x + dir * (44 + k * 20), b = y - 18; ctx.beginPath(); ctx.moveTo(a - dir * 8, b - 12); ctx.lineTo(a + dir * 6, b); ctx.lineTo(a - dir * 8, b + 12); ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.stroke(); ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 5; ctx.stroke(); }
  ctx.fillStyle = '#ffd23f'; ctx.font = '800 40px ' + HUD_FACE; ctx.textAlign = 'center'; ctx.fillText('!', x, y); ctx.restore();
}
export function drawGhosts(L) { ctx.save(); ctx.setLineDash([12, 9]); ctx.lineWidth = 3; ctx.strokeStyle = '#ffd23f'; ctx.globalAlpha = 0.8; L.forEach(q => { ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(q.x + q.w, q.y + q.w * (q.slope || 0)); ctx.stroke(); }); ctx.restore(); }   // (exact name) where a platform is about to appear
export function drawScenery(cam, sx, sy) {
  const on = !!backdrop && backdrop.ok() && !settings.flatStage && !lowQuality() && scenery.scale > 0, S = scenery;
  if (on !== S.shown && backdrop) document.getElementById('bg').style.visibility = on ? 'visible' : 'hidden';
  S.shown = on; if (!on) return false;
  const now = performance.now() / 1000, dt = S.last ? Math.min(0.1, now - S.last) : 0, st = STAGES[currentStage] || STAGES.battlefield, menu = matchState === 'menu', ease = r => 1 - Math.exp(-dt * r); S.last = now; S.t += dt;
  const W = !menu && settings.hazards === true && st.wind, wt = W ? matchFrames % W.every - (W.every - W.dur) : -999, wd = W ? (Math.floor(matchFrames / W.every) % 2 === 0 ? 1 : -1) : 0, blow = W && matchFrames % W.every >= W.every - W.dur ? (Math.floor(matchFrames / W.every) % 2 === 0 ? 1 : -1) : 0;
  S.wind += (blow - S.wind) * ease(2); S.spin += dt * (1 + Math.abs(S.wind) * 9 + Math.abs(S.gust) * 5); S.gust += ((wt > -170 ? wd : 0) - S.gust) * ease(wt > -170 ? 1.7 : 1);   // the mill turns to the stage 170 updates before it blows
  const form = st.cycle && !menu ? stageForm : 'base'; S.formK += ((form === 'base' ? 0 : 1) - S.formK) * ease(3); for (const k in S.lift) S.lift[k] += ((k === form ? 1 : 0) - S.lift[k]) * ease(2.4);
  const calm = flashMode() !== 'normal', glow = calm ? 0.35 : 1, lights = []; let hype = 0;
  if (!menu) {
    for (const e of effects) { const k = { koblast: 14, boom: 16, rays: 4, shock: 2.6, star: 1.6, ring: 1.6, clank: 2.2 }[e.kind]; if (!k) continue; const a = 1 - e.t / e.dur; if (e.kind === 'koblast' || e.kind === 'boom') hype = 1; else if (e.kind === 'rays') hype = Math.max(hype, 0.45); lights.push({ x: e.x, y: e.y, c: linColor(/^#[0-9a-f]{6}$/i.test(e.color) ? e.color : '#ffffff').map(v => v * k * a * glow) }); }
    for (const q of projectiles) { const o = players[q.owner]; if (o) lights.push({ x: q.x, y: q.y, c: linColor(o.color).map(v => v * 1.1) }); }
    lights.sort((a, b) => b.c[0] + b.c[1] + b.c[2] - a.c[0] - a.c[1] - a.c[2]); lights.length = Math.min(lights.length, 4);
  }
  S.excite = Math.max(hype, S.excite - dt * 0.55);
  let lines = 0, punch = 0; if (!menu) for (const e of effects) { const k = { koblast: 1.1, boom: 0.9, rays: 0.95 }[e.kind]; if (!k) continue; const q = e.kind === 'koblast' ? edgeBlast(e) : e, a = k * Math.max(0, 1 - e.t / (e.kind === 'koblast' ? 26 : 15)); if (a > lines) { lines = a; S.focus = { x: (q.x * cam.s + cam.ox) / cssW, y: 1 - (q.y * cam.s + cam.oy) / cssH }; } }
  if (screen === 'start') { const q = roundAt(startT); lines = q.hit < 0 ? 0.5 : 0.22 + 0.8 * Math.exp(-q.hit * 0.07); S.focus = { x: 0.5, y: 1 - START_Y }; }
  S.lines = lines * (calm ? 0.35 : 1); S.punch = S.lines; const look = settings.look || 'anime';
  const who = menu ? (screen ? [] : dolls) : players.filter(p => p.stocks > 0), view = { x: (cssW / 2 - cam.ox - sx) / cam.s, y: (cssH / 2 - cam.oy - sy) / cam.s, h: cssH / cam.s };
  return backdrop.draw({ key: st.scene || (currentStage in STAGES ? currentStage : 'battlefield'), w: st.own ? Math.max(400, Math.min(1000, Math.round(platforms[0].w / 200) * 200)) : platforms[0].w, cssW, cssH, scale: Math.min(dpr, 1.5) * S.scale, view, time: S.t, wind: S.wind, spin: S.spin, excite: S.excite, pulse: S.excite * (calm ? 0 : 0.8), form, formK: S.formK, formLift: S.lift,
    platforms: platforms.filter(q => !q.ink), lights, mf: menu || st.own ? 0 : currentStage === 'lavatemple' ? lavaClock(matchFrames) : matchFrames, hazards: !menu && !st.own && (settings.hazards === true || lavaOn() || capsOn()), BALL: STAGES.craneyard.ball, gust: S.gust, warn: !menu && currentStage === 'arena' && formsOn() && arenaWarn(matchFrames), look, focus: S.focus, lines: S.lines, punch: S.punch, impact: S.cut > 0 && !menu ? (S.cut > S.cutAt ? 1 : 2) : 0, props: menu ? [] : shownProps().map(q => { const o = itemPose(q.type, q.state, S.t, q.vx, q.seed), k = (q.type === 'cabinet' ? 1.1 : q.type === 'teeth' ? 1.65 : 1.3) * q.r / q.base; o.s = k; o.dy += q.base * (k - 1); return Object.assign(q, o); }), figures: who.filter(p => menu || !unseen(p)).map(p => ({ x: p.x, y: p.y + 40, r: 30, a: 0.62 })), shadows: S.scale > 0.5, shut: !!entrance && entrance.t < 150, boss: menu ? null : theBoss(calm), giant: menu ? null : theGiant(), calm, board: currentStage === 'arena' ? scoreboard(menu) : null });
}
function theBoss(calm) {   // M3-BOSS-02 (exact name): how CPU's 3D head stands in this picture, or null
  const m = platforms[0]; if (entrance) return entrancePose(entrance.t, { x: m.x + m.w / 2, y: m.y, me: players[0] }); const B = solo && solo.S && solo.S.boss; return B ? bossPose(B, { me: players[0], t: matchFrames + 180 - Math.min(180, countdown), calm, y: m.y, w: m.w, x0: m.x }) : null;
}
function theGiant() {   // M3-BOSS-03 (exact name): how the forest's face stands behind the stage, or null
  const B = solo && solo.S && solo.S.wood, m = platforms[0]; return B ? giantPose(B, { me: players[0], t: matchFrames, y: m.y, w: m.w, x0: m.x }) : null;
}
export function scoreboard(menu) {   // Arena Shift's stadium screen shows the live match; redrawn only when its text changes
  const S = scenery, two = isTwoP(), alarm = !menu && formsOn() && arenaWarn(matchFrames) && Math.floor(matchFrames / 15) % 2, names = menu ? [FIGHTERS[settings.p1].name, FIGHTERS[settings.p2].name] : mains.map(p => p.s.name), big = menu ? ['VS', ''] : mains.map(p => p.stocks > 0 ? Math.floor(p.hp) + '%' : 'OUT'), dots = menu ? [0, 0] : mains.map(p => p.stocks);
  const key = [names, big, dots, menu, two, alarm].join('|'); if (S.boardKey === key) return { key, canvas: S.board };
  if (!S.board) { S.board = document.createElement('canvas'); S.board.width = 560; S.board.height = 240; } S.boardKey = key; const g = S.board.getContext('2d');
  g.fillStyle = '#0c1230'; g.fillRect(0, 0, 560, 240); g.textAlign = 'center'; const face = HUD_FACE;
  [0, 1].forEach(i => { const x = 140 + i * 280, c = players[i].color; g.fillStyle = c; g.fillRect(i ? 552 : 0, 0, 8, 240); g.font = '700 40px ' + face; g.fillText(names[i].toUpperCase(), x, 62); g.fillStyle = '#fff'; g.font = '800 96px ' + face; g.fillText(big[i], menu ? 280 : x, 158); g.fillStyle = c; for (let k = 0; k < dots[i]; k++) g.fillRect(x - dots[i] * 17 + k * 34 + 5, 190, 24, 14); });
  if (alarm) { g.fillStyle = '#e8243f'; g.fillRect(0, 0, 560, 240); g.fillStyle = '#fff'; g.font = '800 120px ' + face; g.fillText('SHIFT!', 280, 160); }
  return { key, canvas: S.board };
}
export function drawTargetHints(cam) {   // (exact name) a small mark at the screen's edge for every target outside the picture
  ctx.save(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.lineJoin = 'round'; for (const q of solo.S.targets) { const x = q.x * cam.s + cam.ox, y = q.y * cam.s + cam.oy, R = 9; if (!q.on || (x > -10 && x < cssW + 10 && y > -10 && y < cssH + 10)) continue;
    const bx = Math.max(R + 8, Math.min(cssW - R - 8, x)), by = Math.max(R + 8, Math.min(cssH - R - 8, y)), a = Math.atan2(y - by, x - bx); ctx.beginPath(); ctx.moveTo(bx + Math.cos(a) * (R + 7), by + Math.sin(a) * (R + 7)); ctx.lineTo(bx + Math.cos(a + 0.75) * R, by + Math.sin(a + 0.75) * R); ctx.lineTo(bx + Math.cos(a - 0.75) * R, by + Math.sin(a - 0.75) * R); ctx.closePath(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke(); ctx.fillStyle = '#fff'; ctx.fill();
    [[R, '#ff4d4d'], [R * 0.6, '#ffffff'], [R * 0.28, '#ff4d4d']].forEach(([r, c], i) => { ctx.beginPath(); ctx.arc(bx, by, r, 0, Math.PI * 2); if (!i) ctx.stroke(); ctx.fillStyle = c; ctx.fill(); }); } ctx.restore();
}
// A fighter outside the picture shows up in a bubble at the screen's edge, pointing to where it is.
export function drawOffscreen(cam) {
  players.forEach(p => {
    if (p.stocks <= 0) return; const x = p.x * cam.s + cam.ox, y = (p.y - 20) * cam.s + cam.oy, R = Math.max(26, Math.min(40, cssH * 0.055)), pad = R + 16; if (x > -8 && x < cssW + 8 && y > -8 && y < cssH + 8) return;
    const bx = Math.max(pad, Math.min(cssW - pad, x)), by = Math.max(pad, Math.min(cssH - pad, y)), a = Math.atan2(y - by, x - bx), k = R / 78;
    ctx.save(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = p.color; ctx.beginPath(); ctx.moveTo(bx + Math.cos(a) * (R + 13), by + Math.sin(a) * (R + 13)); ctx.lineTo(bx + Math.cos(a + 0.42) * R, by + Math.sin(a + 0.42) * R); ctx.lineTo(bx + Math.cos(a - 0.42) * R, by + Math.sin(a - 0.42) * R); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(bx, by, R, 0, Math.PI * 2); ctx.fillStyle = 'rgba(11, 14, 34, 0.86)'; ctx.fill(); ctx.save(); ctx.clip(); ctx.translate(bx, by); ctx.scale(k, k); ctx.translate(-p.x, -(p.y - 20)); drawStick(p); ctx.restore();
    ctx.strokeStyle = p.color; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(bx, by, R, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
  });
}
// Title screen: the two chosen fighters stand on the chosen stage and show off a move now and then. They are copies, never the match's players.
const DOLL_MOVES = ['fsmash', 'jab', 'usmash', 'ftilt', 'dtilt', 'utilt'].filter(m => attacks[m]);
const dollPool = PLAYER_INIT.map((q, i) => Object.assign(JSON.parse(q), { x: i ? 862 : 738, y: 572, facing: i ? -1 : 1, onGround: true, wasGround: true, trail: [], rest: 90 + i * 70, turn: i * 2 }));
export const dolls = dollPool.slice(0, 2);   // M3-ENG-01: one per slot of the line-up
export function previewStage() {   // the title shows the stage and fighters picked in the menu
  if (matchState !== 'menu' || screen === 'build' || screen === 'looks') return;
  const outfits = pickAlts(settings.p1, settings.alt1 || 0, settings.p2, settings.alt2 || 0), L = matchSlots() || [{ f: settings.p1, alt: outfits[0] }, { f: settings.p2, alt: outfits[1] }], n = L.length;
  dolls.length = 0; dolls.push(...dollPool.slice(0, n));
  dolls.forEach((d, i) => { const k = L[i].f; d.alt = L[i].alt; d.hat = i === 0 && settings.ctl1 !== 'cpu' ? hatFor(k) : null; d.trailSet = i === 0 && settings.ctl1 !== 'cpu' ? trailFor(k) : null; d.x = 800 + (i - (n - 1) / 2) * (n < 3 ? 124 : 96); d.facing = d.x > 800 ? -1 : 1; if (d.fighter !== k) { setFighter(d, k); d.rest = Math.min(d.rest, 12); d.attackFrame = 0; d.attackType = null; } });
  const key = STAGES[settings.stage] ? settings.stage : 'battlefield', other = key === 'own' && STAGES.own.code !== settings.plan; if (other) layText(settings.plan); if (other || key !== currentStage) { currentStageTo(key); platformsTo(getPlatforms()); }
}
export function stepDolls() {
  dolls.forEach(d => {
    if (d.attackFrame > 0) { const a = atkData(d); if (++d.attackFrame > a.startup + a.active + a.recovery) { d.attackFrame = 0; d.attackType = null; } }
    else if (--d.rest <= 0) { d.attackType = DOLL_MOVES[d.turn++ % DOLL_MOVES.length]; d.attackFrame = 1; d.rest = 150 + (d.id * 47 + d.turn * 31) % 90; }
    updateArms(d); updateLegs(d);
  });
}
function menuCamera() {   // stands the two fighters inside the title's free middle area (#t-ring), with a slow drift for depth
  const el = document.getElementById('t-ring'), q = el && el.getBoundingClientRect ? el.getBoundingClientRect() : null; if (!q || !q.width) return getCamera();
  const s = Math.max(0.5, Math.min(q.height / 200, q.width / (dolls.length < 3 ? 330 : 90 + dolls.length * 96), cssH / 330)), t = scenery.t, foot = q.top + q.height * 0.9;
  return { s, ox: q.left + q.width / 2 - (800 + Math.sin(t * 0.21) * 16) * s, oy: foot - (612 + Math.sin(t * 0.16) * 5) * s };
}
export function drawDolls() { if (!lowQuality()) dolls.forEach(d => drawTrail(d)); dolls.forEach(d => drawStick(d)); }
export function wireView() {   // once, when the page is there: its buttons and listeners
  resize();
  window.addEventListener('resize', resize);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', resize);
  window.addEventListener('orientationchange', () => setTimeout(resize, 100));
  window.addEventListener('resize', () => { platformsTo(getPlatforms()); if (matchState === 'menu') refreshMenu(); });   // the title's labels are shorter on a small screen
  dollPool.forEach(d => setFighter(d, 'stick'));
  if (isTouch) scenery.q.i = 1;   // phones start the scenery at 3/4 resolution; it steps down from there if frames are slow
}
