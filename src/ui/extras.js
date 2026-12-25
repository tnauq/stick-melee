// The pages of the fighters, the shooting gallery, the pose editor, crash reports.
import { Math } from '../sim/exact.js';
import { FIGHTER_KEYS } from '../sim/tables.js';
import { BUILD, VERSION } from '../data/const.js';
import { FIGHTERS } from '../data/fighters.js';
import { STAGES } from '../data/stages.js';
import { UNLOCKS } from '../data/unlocks.js';
import { poseAt } from '../sim/kit.js';
import { currentStage, gameMode, matchFrames, matchState, PLAYER_INIT, players, setFighter, settings, solo } from '../sim/world.js';
import { activeHitboxes, atkData, feetWorld, handWorld, headWorld, updateArms, updateLegs } from '../sim/body.js';
import { actionData } from '../sim/moves.js';
import { newShoot, shootWords, shootWordsLine, stepShoot } from '../modes/shoot.js';
import { MUSIC, SFX } from '../audio/sound.js';
import { drawStick, pictureTo, silhouetteTo, stepFlair } from '../render/figure.js';
import { CRASH_ROWS, crashFile, crashReport, crashShelf, crashWords } from './crash.js';
import { openEditor } from './editor.js';
import { barsHtml, BIOS, GALLERY_POSES, poseName } from './gallery.js';
import { MOVE_NAMES, recordRows } from './home.js';
import { replayFile } from './replays.js';
import { $, canvas, cssH, cssW, ctx, dpr, isTouch, padConnected, show } from './page.js';
import { net, padMenuLockTo, prevNav, recordOf, reel, screen } from './now.js';
import { hatFor, isOpen, openKeys, openStages, saveData, saveSettings, writeSave } from './saves.js';
import { openMenu } from './flow.js';
import { reelCopy } from './cinema.js';
import { tour } from './journeys.js';
import { openScreen, refreshScreen } from './rooms.js';
import { fighterPic, unlockPic } from './pictures.js';

// ---- the fighters, one by one (M3-MODE-08)
export const gal = { f: '', pose: 0, alt: 0, t: 0, doll: null };
export function showFighter(f, alt = 0) { const d = Object.assign(JSON.parse(PLAYER_INIT[0]), { x: 0, y: 0, facing: 1, onGround: true, wasGround: true, trail: [], alt }); setFighter(d, f); d.hat = isOpen(f) ? hatFor(f) : null; Object.assign(gal, { f, alt, t: 0, doll: d, end: false }); }   // (exact name)
export function openGallery() { showFighter(recordOf !== 'all' ? recordOf : settings.p1); gal.pose = 0; openScreen('gallery'); }
export function stepGallery() {   // (exact name) once per update: the pose or the move that is chosen, again and again
  if (screen === 'tour') { if (gal.f !== tour.f || !gal.end) { showFighter(tour.f, tour.alt); gal.end = true; } const L = ['win0', 'taunt', 'win1', 'win2']; gal.pose = GALLERY_POSES.indexOf(L[Math.floor(gal.t / 125) % 4]); if (gal.t % 125 === 0) gal.doll.action = null; }   // M3-MODE-09: what he does while his ending is read
  const d = gal.doll, k = isOpen(gal.f) ? GALLERY_POSES[gal.pose] : 'idle', n = screen === 'tour' ? gal.t++ % 125 : gal.t++; if (!d) return; d.animT++; Object.assign(d, { attackType: null, attackFrame: 0, action: null, vx: 0, vy: 0, running: false, shielding: false, hitstun: 0, onGround: true });
  if (k === 'walk') d.vx = d.s.walk * 0.8; else if (k === 'run') { d.vx = d.s.dash; d.running = true; } else if (k === 'jump' || k === 'fall') { d.onGround = false; d.vy = k === 'jump' ? -9 : 9; } else if (k === 'shield') d.shielding = true; else if (k === 'hurt') d.hitstun = 20;
  else if (k === 'taunt' || /^win/.test(k)) { const V = k === 'taunt' ? actionData(d, 'taunt') : d.s.victory[+k.slice(3)]; if (V && V.poses) d.action = { type: 'taunt', t: Math.min(V.dur - 1, n % (V.dur + 50)), dur: V.dur, poses: V.poses }; }
  else if (k !== 'idle') { d.attackType = k; const a = atkData(d), len = a.startup + a.active + a.recovery, f = n % (len + 34); d.onGround = !/^[nfbud]air$/.test(k); if (f < len) d.attackFrame = f + 1; else d.attackType = null; }
  updateArms(d); updateLegs(d); stepFlair([d]);
}
export function drawGallery(id) {   // (exact name) on the game's canvas, then copied, as drawWinners does
  const cv = $(id), c = cv && cv.getContext ? cv.getContext('2d') : null, d = gal.doll; if (!c || !c.clearRect || !d) return; const W = Math.min(cv.width, canvas.width, canvas.height), k = W / 172;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, W); ctx.translate(W / 2, W * 0.9 - 40 * k); ctx.scale(k, k); pictureTo(true); silhouetteTo(isOpen(gal.f) ? null : '#2d356b'); drawStick(d); silhouetteTo(null); pictureTo(false); ctx.restore(); c.clearRect(0, 0, cv.width, cv.height); c.drawImage(canvas, 0, 0, W, W, 0, 0, cv.width, cv.height);
}
export function refreshGallery() {   // (exact name)
  const T = (id, t) => { const e = $(id); if (e) e.textContent = t; }, open = isOpen(gal.f), F = FIGHTERS[gal.f], u = UNLOCKS.find(q => q.id === gal.f); FIGHTER_KEYS.forEach(k => { unlockPicOf('ga-i-' + k, k); const e = $('ga-f-' + k); if (e && e.classList) e.classList.toggle('cur', k === gal.f); if (e && e.setAttribute) e.setAttribute('aria-label', isOpen(k) ? FIGHTERS[k].name : 'Not won yet'); });
  T('ga-name', open ? F.name : '???'); T('ga-desc', open ? F.desc : u ? u.hint : ''); T('ga-bio', open ? BIOS[gal.f] || '' : ''); T('ga-pose', open ? poseName(GALLERY_POSES[gal.pose], F) : '???'); const A = F.alts || [{}]; T('ga-out', 'Outfit: ' + (A[gal.alt] && A[gal.alt].name ? A[gal.alt].name : 'Own colour')); ['ga-prev', 'ga-next', 'ga-out', 'ga-pick', 'ga-bars', 'ga-nums'].forEach(id => show(id, open));
  if (open) { $('ga-bars').innerHTML = barsHtml(F, FIGHTER_KEYS.map(k => FIGHTERS[k])); const nm = m => (F.info && F.info.moves[m]) || MOVE_NAMES[m] || m, rows = recordRows(saveData, gal.f, FIGHTER_KEYS, nm); $('ga-nums').innerHTML = saveData.played[gal.f] ? rows.slice(0, 6).concat(rows.slice(-1)).map(([a, b]) => `<span>${a}</span><b>${b}</b>`).join('') : '<span>You have not played with this fighter yet</span><b></b>'; }
}
function unlockPicOf(id, k) { if (isOpen(k)) fighterPic(id, k, 0, 0, true); else unlockPic(id, { kind: 'fighter', id: k }, false); }   // whoever is not won yet is a shadow
export function flipPose(d) { gal.pose = (gal.pose + d + GALLERY_POSES.length) % GALLERY_POSES.length; gal.t = 0; refreshScreen(); }
// ---- the pose and hitbox editor (M2-ENG-07): a tool, only with ?debug in the address, on the key P
export const debugTools = typeof location !== 'undefined' && /[?&]debug\b/.test(location.search || '');
export let editing = false;
export function startEditor() {   // (exact name)
  if (!debugTools || editing) return; editing = true; const far = d => handWorld(Object.assign({}, d, { arm: { nS: d.arm.fS, nE: d.arm.fE } }));
  openEditor({ kits: FIGHTERS, moves: Object.keys(MOVE_NAMES), pose: poseAt, make: kit => { const d = Object.assign(JSON.parse(PLAYER_INIT[0]), { x: 0, y: 0, facing: 1, onGround: true, wasGround: true, trail: [] }); d.fighter = Object.keys(FIGHTERS).find(k => FIGHTERS[k].name === kit.name); d.s = kit; return d; }, settle: d => { d.onGround = !/^[nfbud]air$/.test(d.attackType); for (let i = 0; i < 14; i++) { updateArms(d); updateLegs(d); } }, hand: handWorld, far, feet: feetWorld, head: headWorld, boxes: activeHitboxes, data: atkData,
    paint: (cv, d, k, x, y) => { const c = cv.getContext('2d'), W = Math.min(cv.width, canvas.width), H = Math.min(cv.height, canvas.height); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H); ctx.translate(x, y); ctx.scale(k, k); pictureTo(true); drawStick(d); pictureTo(false); ctx.restore(); c.clearRect(0, 0, cv.width, cv.height); c.drawImage(canvas, 0, 0, W, H, 0, 0, W, H); }, closed: () => { editing = false; } });
}
// ---- the credits as a shooting gallery (M3-MODE-09)
export let credRun = null, shotFrom = 'credits';
export const trigger = { keys: {}, aim: null, fire: false, dx: 0, dy: 0 };
export function openShoot(from) { shotFrom = from; credRun = newShoot(shootWords(openKeys().map(k => FIGHTERS[k].name), openStages().map(k => STAGES[k].name))); Object.assign(trigger, { keys: {}, aim: null, fire: false, dx: 0, dy: 0 }); openScreen('shoot'); MUSIC.start('results'); refreshShot(); }   // (exact name)
export function closeShoot() { credRun = null; openScreen(shotFrom); MUSIC.start('title'); }
export function stepShot() {   // (exact name) once per update
  const K = trigger.keys, S = credRun, d = (a, b) => (K[a] || K[b] ? 1 : 0); if (!S || S.done) return; const w = stepShoot(S, { dx: trigger.dx + d('ArrowRight', 'KeyD') - d('ArrowLeft', 'KeyA'), dy: trigger.dy + d('ArrowDown', 'KeyS') - d('ArrowUp', 'KeyW'), aim: trigger.aim, fire: trigger.fire || !!(K.KeyJ || K.Space || K.Enter) }, cssW / cssH);
  if (S.fire.some(q => q.t === S.t)) SFX.swing('volt', false, 'zap'); if (w) SFX.star(); trigger.aim = null; trigger.fire = false; if (w || S.done || S.t === 1) refreshShot(); if (S.done && S.points > (saveData.shot || 0)) { saveData.shot = S.points; writeSave(); S.record = true; SFX.twinkle(); refreshShot(); }
}
function refreshShot() {
  const S = credRun; if (!S) return; $('sh-title').textContent = shootWordsLine(S); show('sh-again', S.done); $('sh-note').textContent = S.done ? (S.record ? 'A new record! ' : 'Your best: ' + (saveData.shot || 0) + ' points. ') + 'Thank you for playing.' : S.t > 1 ? '' : padConnected ? 'Stick: aim. A: shoot. B: leave.' : isTouch ? 'Tap the names.' : 'Move the mouse and click, or use the direction keys and J.';
}
export function shootPad(pads, nav) { const gp = Array.prototype.find.call(pads || [], Boolean), ax = i => { const x = (gp && gp.axes && gp.axes[i]) || 0; return Math.abs(x) > 0.15 ? x : 0; }; trigger.dx = ax(0); trigger.dy = ax(1); if (nav.a && !prevNav.a) { if (credRun && credRun.done) openShoot(shotFrom); else trigger.fire = true; } if (nav.b && !prevNav.b) { padMenuLockTo(true); closeShoot(); } }
// ---- crash reports (M4-REL-03): settings.crashLog absent = not asked yet, true = keep them, false = do not
export let halted = false, crashN = 0, crashAt = -1e9, crashLast = null, crashAsk = false, crashList = [];
export function crashAskTo(v) { return (crashAsk = v); }
export function crashListTo(v) { return (crashList = v); }
const crashSeen = new Set();
export function crashed(err, soft) {   // (exact name) something broke; soft = the match may go on
  const now = performance.now(), key = String((err && (err.stack || err.message)) || err).slice(0, 300); if (typeof console !== 'undefined') console.error(err); crashN = now - crashAt < 4000 ? crashN + 1 : 1; crashAt = now;
  if (!crashSeen.has(key)) {
    crashSeen.add(key); let replay = null; try { if (reel) replay = replayFile(reelCopy(reel, 1, Date.now())); } catch (e) { replay = null; }
    crashLast = crashReport(err, { build: BUILD, version: VERSION, where: { state: matchState, screen, mode: solo ? solo.key : gameMode, stage: currentStage, frame: matchFrames, fighters: players.map(q => q.fighter).join(' '), online: net.live }, agent: navigator.userAgent, size: cssW + 'x' + cssH + '@' + dpr, replay }, Date.now()); if (settings.crashLog) crashShelf.add(crashLast).then(readCrashes);
  }
  if (soft) return; if (crashN > 4) { halted = true; show('halt', true); return; }
  net.live = false; openMenu(); if (settings.crashLog === undefined) { crashAsk = true; openScreen('crash'); }
}
function readCrashes() { return crashShelf.all().then(L => { crashList = L; if (screen === 'crash') refreshScreen(); }); }
export function refreshCrash() {   // (exact name)
  const on = settings.crashLog === true, ask = crashAsk && !on, L = ask ? [] : crashList; $('cr-keep').textContent = 'Keep reports: ' + (on ? 'On' : 'Off');
  $('cr-text').textContent = (crashAsk ? 'Something broke, and the game went back to the menu. ' : '') + (on ? (L.length ? 'The last ' + (L.length > 1 ? L.length + ' reports, on this device only. ' : 'report, on this device only. ') + 'Save them as a file to pass them on.' : 'Reports are kept on this device from now on. There is none yet.') : 'The game can keep a report of what went wrong. It stays on this device and is never sent; you can save it as a file for whoever repairs the game.');
  CRASH_ROWS.forEach(i => { const R = L[i]; show('cr-' + i, !!R); if (R) { $('cr-t' + i).textContent = R.error; $('cr-w' + i).textContent = crashWords(R); } }); $('cr-save').textContent = ask ? 'Keep a report' : 'Save as a file'; $('cr-del').textContent = ask ? 'No, thanks' : 'Delete all'; show('cr-save', ask || L.length > 0); show('cr-del', ask || L.length > 0); show('cr-keep', !ask);
}
export function keepCrashes(on) { settings.crashLog = on; saveSettings(); if (on && crashAsk && crashLast) crashShelf.add(crashLast).then(readCrashes); }
export function openCrash() { crashAsk = false; openScreen('crash'); readCrashes(); }
export function saveCrashes() { const url = URL.createObjectURL(new Blob([crashFile(crashList)], { type: 'application/json' })), a = document.createElement('a'); a.href = url; a.download = 'stick-melee-crash-reports.json'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); }
export function wireExtras() {   // once, when the page is there: its buttons and listeners
  if (typeof window !== 'undefined' && window.addEventListener) {
    window.addEventListener('error', e => { if (e.error && String(e.filename || '').startsWith(location.origin)) crashed(e.error, true); });
    window.addEventListener('unhandledrejection', e => { const r = e.reason; if (r instanceof Error && !(globalThis.DOMException && r instanceof globalThis.DOMException) && !/fetch|network|load/i.test(r.message)) crashed(r, true); });
  }
}
