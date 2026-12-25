// Replays: recording, the shelf, watching, winding, sharing.
import { Math } from '../sim/exact.js';
import { FIGHTER_KEYS, STAGE_KEYS } from '../sim/tables.js';
import { FIGHTERS } from '../data/fighters.js';
import { HUD_FACE } from '../data/hud.js';
import { STAGES } from '../data/stages.js';
import { tapes } from '../sim/tape.js';
import { countdown, cpuBlankInput, cpuRng, currentStage, frameTo, gameMode, goFlashTo, isCpu, itemRng, items, lineup, mains, matchFrames, matchState, players, projectiles, rules, rulesTo, settings, simEventsTo, solo, stageView, winSideTo } from '../sim/world.js';
import { restore, snapshot } from '../sim/snapshot.js';
import { newPlan, readPlan } from '../sim/plan.js';
import { SOLO_MODES } from '../modes/solo.js';
import { bloodTo, decalsTo, effectsTo, impactTTo, particlesTo, screenFlashTo, shakeTo } from '../render/effects.js';
import { follow, resetFollow } from '../render/view.js';
import { leaveWatch, lobby, REPLAY_KNOWN } from '../net/party.js';
import { WATCH_BEHIND } from '../net/play.js';
import { overflowing, PLAY_SPEEDS, readReplay, REPLAY_ROWS, replayClock, replayDay, replayFile, replayList, replayWho, SIM_SETTINGS, vault } from './replays.js';
import { $, bindTap, canvas, cssH, cssW, ctx, cycle, isTouch, show } from './page.js';
import { aside, asideTo, cinema, debugHitboxes, debugHitboxesTo, net, newReel, padMenuLock, padMenuLockTo, PRESENT, prevNav, reel, screen } from './now.js';
import { tagsOn } from './saves.js';
import { hasWon, openMenu, sideColor, startMatch, update } from './flow.js';
import { overT, overTTo, winnersTo } from './ending.js';
import { photo } from './photo.js';
import { openScreen, refreshScreen } from './rooms.js';
import { fighterPic } from './pictures.js';
import { linkOf, readLink } from './links.js';
import { clip, clipSecs, clipShape, clipTurn, closeClip, openClip, saveClip, shareClip, startClip } from './clips.js';

// A replay = how the match began and what every person pressed (src/sim/tape.js); the game plays it again, CPUs and all. It counts for no statistics and leaves the player's settings alone.
export function newSeed() {   // (exact name) the seed of a CPU's dice: drawn and written down, or read from the replay
  if (cinema.on) return cinema.rec.seeds[cinema.seed++] >>> 0; const v = net.live ? net.seed : (Math.random() * 4294967296) >>> 0; if (reel) reel.seeds.push(v); return v;
}
export function loadReel() {   // (exact name) the match is set up: write down how it began
  Object.assign(reel, { mode: gameMode, tour: solo && solo.tour ? JSON.parse(JSON.stringify(solo.tour)) : null, adv: solo ? solo.adv : null, star: solo && solo.star ? JSON.parse(JSON.stringify(solo.star)) : null, f: solo ? solo.f : null, alt: solo ? solo.alt : 0, slots: lineup && !solo ? JSON.parse(JSON.stringify(lineup.slots)) : null, ff: !!(lineup && lineup.ff), rules: JSON.parse(JSON.stringify(rules)), set: Object.fromEntries(SIM_SETTINGS.map(k => [k, settings[k]]).filter(q => q[1] !== undefined)), stage: currentStage, countdown }, currentStage === 'own' ? { plan: STAGES.own.code } : {});
}
const printF = new Float64Array(1), printW = new Uint32Array(printF.buffer);
export function matchPrint() {   // (exact name) a checksum (FNV-1a) of where everybody is, how fast, how hurt, and of the dice
  let h = 0x811c9dc5; const put = v => { printF[0] = +v || 0; for (const w of printW) { h ^= w; h = Math.imul(h, 0x01000193) >>> 0; } };
  players.forEach(p => { put(p.x); put(p.y); put(p.vx); put(p.vy); put(p.kbVx); put(p.kbVy); put(p.hp); put(p.stocks); put(p.shieldHP); }); cpuRng.forEach(q => put(q.s)); put(itemRng.s); put(projectiles.length); put(items.length); put(matchFrames); return h;
}
export function tapeTick() {   // (exact name) after every update of a running match: count it, check it, notice the end
  const T = cinema.on ? cinema : reel; if (!T) return; T.t++;
  if (T.t % 120 === 0) { const h = matchPrint(), was = cinema.on ? cinema.rec.prints[T.t / 120 - 1] : 0; if (reel) reel.prints.push(h); else if (cinema.odd < 0 && was !== undefined && was !== h) { cinema.odd = T.t; refreshCinema(); } }
  if (reel) { if (matchState === 'gameOver') keepReel(); return; }
  if (T.t % 600 === 0) markCinema(); if (T.t >= T.rec.len && matchState === 'playing' && !T.rec.live) { T.paused = T.over = true; refreshCinema(); }   // the match went another way: there is nothing more to read
}
export let shelfOf = null, lastReel = null, shelfNew = [], shelfAsk = null;   // the replays on the shelf (null = not read yet); the match that has just ended; those that ended while the shelf was being read
export function lastReelTo(v) { return (lastReel = v); }
export function reelCopy(q, id, at) {   // (exact name) a recording as a replay, finished or not
  const { t, tapes: L, ...how } = q;
  return Object.assign({ id, at, name: '', keep: false }, how, { len: t, who: mains.map(p => Object.assign({ f: p.fighter, alt: p.alt || 0, cpu: isCpu(p), id: p.id }, tagsOn[p.id] ? { tag: tagsOn[p.id] } : {})), won: solo ? [] : mains.filter(hasWon).map(p => p.id), tapes: mains.map((p, i) => (L[i] ? tapes.bytes(L[i]) : null)) });
}
export function keepReel() {   // (exact name) the match is over: onto the shelf, the oldest unsaved one rolls off
  const at = Date.now(), q = reel; newReel(null); lastReel = reelCopy(q, Math.max(at, lastReel ? lastReel.id + 1 : 0), at);
  toShelf(lastReel);
}
function toShelf(R) { if (shelfOf && shelfOf.some(q => q.id === R.id)) return; vault.put(R); if (shelfOf) { shelfOf.push(R); rollShelf(); } else { shelfNew.push(R); readShelf(); } }
function rollShelf() { overflowing(shelfOf).forEach(id => { shelfOf = shelfOf.filter(R => R.id !== id); vault.del(id); }); }
function readShelf() { return shelfAsk || (shelfAsk = vault.all().then(L => { shelfOf = L.filter(R => R && Array.isArray(R.tapes) && !shelfNew.some(q => q.id === R.id)).concat(shelfNew); shelfNew = []; rollShelf(); if (screen === 'replays') refreshScreen(); })); }
export function cinemaInput(p) { const D = cinema.data[p.id], k = cinema.at[p.id]++ * tapes.size; return D && k + tapes.size <= D.length ? tapes.unpack(D, k) : cpuBlankInput(); }   // (exact name) what this person pressed in this update
function putSettings(S) { SIM_SETTINGS.forEach(k => { if (S[k] === undefined) delete settings[k]; else settings[k] = S[k]; }); }
export function stepAside(S) { if (!aside) asideTo(Object.fromEntries(SIM_SETTINGS.map(k => [k, settings[k]]))); putSettings(S); }   // (exact names) other settings for the simulation, never saved; stepBack brings the player's own back
export function stepBack() { if (!aside) return; putSettings(aside); asideTo(null); }
export function playReplay(R) {   // (exact name) from the start; the viewer's settings step aside until closeCinema
  closeCinema(); stepAside(R.set);
  Object.assign(cinema, { on: true, rec: R, data: R.tapes.map(B => (B ? tapes.read(B) : null)), at: [0, 0, 0, 0], seed: 0, t: 0, goal: -1, speed: 1, paused: false, over: false, marks: [], odd: -1, cam: null, idle: 0, hold: false, said: '', wait: 0 });
  startMatch({ mode: R.mode, tour: R.tour, adv: R.adv, star: R.star, f: R.f, alt: R.alt, replay: R, countdown: R.countdown }); frameTo(R.frame || 0); winnersTo([]); overTTo(0); markCinema(); show('ui', false); show('pausebtn', false); show('cinema', true); refreshCinema();
}
export function closeCinema() {   // (exact name)
  if (!cinema.on) return; closeClip(); stepBack();
  Object.assign(cinema, { on: false, rec: null, data: [], marks: [], cam: null, goal: -1, drag: null }); PRESENT.on = true; show('cinema', false);
}
function leaveCinema() { if (cinema.rec && cinema.rec.watch) { leaveWatch(); return; } const id = cinema.rec && cinema.rec.id; openMenu(); openScreen('replays'); pickReplay(id); }
function markCinema() { const C = cinema; if (!C.marks.some(m => m.t === C.t)) C.marks.push({ t: C.t, at: C.at.slice(), seed: C.seed, rules: JSON.stringify(rules), snap: snapshot() }); }   // (exact name) every 600 updates: a place to wind back to
export function cinemaSeek(t) {   // (exact name) wind to update t: back = the last mark before it, then on without picture or sound
  const C = cinema; t = Math.max(0, Math.min(C.rec.live ? Math.max(C.t, C.rec.len - WATCH_BEHIND) : C.rec.len, Math.round(t))); if (t < C.t) { const m = C.marks.filter(q => q.t <= t).sort((a, b) => b.t - a.t)[0]; restore(m.snap); rulesTo(JSON.parse(m.rules)); winSideTo(null); C.t = m.t; C.at = m.at.slice(); C.seed = m.seed; goFlashTo(0); overTTo(0); }
  if (C.over && t < C.rec.len) { C.over = false; C.paused = false; } C.goal = t; C.idle = 0;
}
export function cinemaFrame() {   // (exact name) once per picture: winds towards the goal for at most 24 ms; true = no ordinary update in this picture
  const C = cinema; if (C.goal >= 0) {
    const t0 = performance.now(); PRESENT.on = false; while (C.t < C.goal && matchState === 'playing' && performance.now() - t0 < 24) { update(); if (C.over && C.t < C.goal) break; } PRESENT.on = true;
    if (C.t >= C.goal || matchState !== 'playing' || C.over) { C.goal = -1; if (matchState !== 'playing') { C.over = C.paused = true; overTTo(100); } freshPicture(); } refreshCinema(); return true;
  }
  if (clip.phase) return clipTurn();   // M5-SOC-01
  if (C.rec.watch && !C.rec.live && C.over && lobby.state === 'room' && ++C.wait > 240) { leaveWatch(); return true; }   // M5-NET-02: whoever plays the next match is led back to the room
  if (C.rec.live) { const left = C.rec.len - C.t; C.hold = C.hold ? left < 40 : left < 1; if (C.hold) { refreshCinema(); return true; } }   // M4-NET-09: nothing more has come yet
  if (matchState === 'gameOver' && overT >= 100 && !C.over) { C.over = C.paused = true; } if (!C.paused) C.idle++; if (C.t % 10 === 0 || C.paused) refreshCinema(); return C.paused;
}
export function freshPicture() { particlesTo([]); effectsTo([]); bloodTo([]); decalsTo([]); shakeTo(0); screenFlashTo(0); impactTTo(0); simEventsTo([]); players.forEach(q => { q.hpShown = q.hpTarget = q.hp; q.hudShake = 0; }); resetFollow(); }   // after a jump: nothing of the old place stays on the picture
export function cinemaPlay(stop) {   // (exact name) pause and go on; at the end: once more from the start
  const C = cinema; C.idle = 0; if (stop === undefined && C.over) { cinemaSeek(0); C.over = C.paused = false; } else C.paused = stop === undefined ? !C.paused : stop; refreshCinema();
}
function cinemaStep(d) { const C = cinema; C.idle = 0; C.paused = true; if (d > 0 && !C.over && matchState === 'playing') { update(); C.paused = true; } else if (d < 0) { const t = C.t - 1; cinemaSeek(t); C.paused = true; } refreshCinema(); }   // (exact name) one update on, or back
function cinemaSpeed(d) { const i = PLAY_SPEEDS.indexOf(cinema.speed); cinema.speed = PLAY_SPEEDS[d ? Math.max(0, Math.min(PLAY_SPEEDS.length - 1, i + d)) : (i + 1) % PLAY_SPEEDS.length]; cinema.idle = 0; refreshCinema(); }
function cinemaCam(on) { const C = cinema; C.idle = 0; if (on === undefined ? !C.cam : on) C.cam = C.cam || { x: follow.x, y: follow.y, h: follow.h }; else C.cam = null; refreshCinema(); }   // (exact name) the free camera: drag, two fingers or the wheel, the C-stick and the triggers
export function panCinema(dx, dy, zoom = 1) { if (!photo.on) cinemaCam(true); const C = photo.on ? photo.cam : cinema.cam, V = stageView(); C.h = Math.max(120, Math.min(V.h * 2.2, C.h * zoom)); C.x = Math.max(V.x - V.w / 2, Math.min(V.x + V.w * 1.5, C.x + dx * C.h / cssH)); C.y = Math.max(V.y - V.h / 2, Math.min(V.y + V.h * 1.5, C.y + dy * C.h / cssH)); }   // (exact name) pixels of the screen
export function refreshCinema() {   // (exact name) the bar
  const C = cinema, R = C.rec, T = (id, t) => { const e = $(id); if (e && e.textContent !== t) e.textContent = t; }, W = (id, w) => { const e = $(id); if (e && e.style) e.style.width = w; }; if (!C.on) return;
  T('d-play', C.over ? 'Again' : C.paused ? 'Play' : 'Pause'); T('d-speed', 'x' + C.speed); T('d-time', R.live ? (R.len - C.t < 200 ? 'Live, ' : 'Behind, ') + replayClock(C.t) : replayClock(C.t) + ' / ' + replayClock(R.len)); W('d-fill', 100 * C.t / R.len + '%'); T('d-note', C.goal >= 0 ? 'Winding ...' : C.odd >= 0 ? 'Made with another version of the game: from ' + replayClock(C.odd) + ' on it no longer shows what happened' : C.hold ? 'Waiting for the two ...' : C.said && (C.over || C.rec.len - C.t < 200) ? C.said : '');
  show('d-odd', C.odd >= 0); { const e = $('d-odd'); if (e && e.style) e.style.left = 100 * C.odd / R.len + '%'; } [['d-inputs', C.inputs], ['d-boxes', debugHitboxes], ['d-cam', !!C.cam]].forEach(([id, on]) => { const e = $(id); if (e && e.classList) e.classList.toggle('cur', !!on); });
  const e = $('cinema'); if (e && e.classList) e.classList.toggle('away', C.idle > 240 && !C.paused);   // four seconds without a touch: out of the picture
}
export function cinemaKey(code, again) {   // (exact name) true = used
  const D = { ArrowLeft: () => cinemaSeek(cinema.t - 600), ArrowRight: () => cinemaSeek(cinema.t + 600), Comma: () => cinemaStep(-1), Period: () => cinemaStep(1), KeyA: () => panCinema(-60, 0), KeyD: () => panCinema(60, 0), KeyW: () => panCinema(0, -60), KeyS: () => panCinema(0, 60), Equal: () => panCinema(0, 0, 0.9), Minus: () => panCinema(0, 0, 1.1) }, O = { Space: () => cinemaPlay(), Enter: () => cinemaPlay(), KeyK: () => cinemaPlay(), ArrowUp: () => cinemaSpeed(1), ArrowDown: () => cinemaSpeed(-1), KeyI: () => { cinema.inputs = !cinema.inputs; }, KeyH: () => { debugHitboxesTo(!debugHitboxes); }, KeyC: () => cinemaCam(), Home: () => cinemaSeek(0), End: () => cinemaSeek(cinema.rec.len), KeyV: () => openClip(), Escape: () => leaveCinema() };
  if (clip.phase) { if (code === 'Escape' && !again) closeClip(); return true; } const f = D[code] || (again ? null : O[code]); if (!f) return !!O[code]; cinema.idle = 0; f(); refreshCinema(); return true;
}
export function cinemaPad(pads, nav) {   // (exact name) A pause, B back, left / right 10 s, up / down speed, X inputs, Y hitboxes, R one update, C-stick and triggers the camera, L the camera follows again
  const n = k => nav[k] && !prevNav[k]; if (clip.phase) { if (n('b')) { padMenuLockTo(true); closeClip(); } else if (n('a') && !padMenuLock) startClip('film'); else if (n('y')) startClip('gif'); else if (n('R')) clipSecs(); else if (n('U')) clipShape(); else if (n('x')) saveClip(); return; } if (n('a') && !padMenuLock) cinemaPlay(); if (n('b')) { padMenuLockTo(true); leaveCinema(); return; } if (n('L')) cinemaSeek(cinema.t - 600); if (n('R')) cinemaSeek(cinema.t + 600); if (n('U')) cinemaSpeed(1); if (n('D')) cinemaSpeed(-1); if (n('x')) cinema.inputs = !cinema.inputs; if (n('y')) debugHitboxesTo(!debugHitboxes);
  const gp = Array.prototype.find.call(pads || [], Boolean), v = i => (gp && gp.buttons && gp.buttons[i] ? Math.max(gp.buttons[i].value || 0, gp.buttons[i].pressed ? 1 : 0) : 0), ax = i => { const x = (gp && gp.axes && gp.axes[i]) || 0; return Math.abs(x) > 0.25 ? x : 0; }; if (!gp) return;
  nav.step = v(5) > 0.5; nav.home = v(4) > 0.5; if (n('step')) cinemaStep(1); if (n('home')) cinemaCam(false); const z = v(6) - v(7); if (ax(2) || ax(3) || Math.abs(z) > 0.3) panCinema(ax(2) * 14, ax(3) * 14, 1 + 0.03 * (Math.abs(z) > 0.3 ? z : 0));
}
export function drawCinemaInputs() {   // (exact name) what everybody presses: both sticks, the buttons
  const L = mains.filter(p => p.stocks > 0 || mains.length === 2), w = Math.min(190, (cssW - 24) / L.length - 8), bar = $('cinema'), y = cssH - ((bar && bar.offsetHeight) || 82) - 50, k = Math.min(1, w / 170); ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  L.forEach((p, i) => { const I = p.input || {}, x = cssW / 2 + (i - (L.length - 1) / 2) * (w + 8) - w / 2, on = [['A', I.attackHeld || I.attackPressed], ['B', I.specialHeld || I.specialPressed], ['J', I.jump], ['S', I.shield], ['G', I.grabPressed]];
    ctx.fillStyle = 'rgba(8,10,28,0.72)'; ctx.fillRect(x, y, w, 46); ctx.fillStyle = sideColor(p); ctx.fillRect(x, y, 4, 46); const ring = (cx, v, c) => { ctx.strokeStyle = '#8fa3d9'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, y + 23, 15 * k, 0, 7); ctx.stroke(); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(cx + v.x * 13 * k, y + 23 + v.y * 13 * k, 5 * k, 0, 7); ctx.fill(); };
    ring(x + 24 * k, { x: I.stickX || 0, y: I.stickY || 0 }, '#fff'); ring(x + 60 * k, I.cstickHeld || { x: 0, y: 0 }, '#ffd23f'); ctx.font = '700 ' + Math.round(13 * k) + 'px ' + HUD_FACE; on.forEach(([t, v], n) => { const cx = x + (90 + n * 18) * k; ctx.fillStyle = v ? '#ffd23f' : 'rgba(143,163,217,0.25)'; ctx.fillRect(cx - 8 * k, y + 14, 16 * k, 18); ctx.fillStyle = v ? '#0b0e22' : '#8fa3d9'; ctx.fillText(t, cx, y + 24); }); });
  ctx.restore();
}
const ySel = { who: null, where: null, kept: false, id: null, note: '' };   // the filters, the chosen replay, a line of news
function pickReplay(id) { ySel.id = id; ySel.note = ''; if (screen === 'replays') refreshScreen(); }
function shownReplays() { return replayList(shelfOf || [], ySel); }
function chosenReplay() { const L = shownReplays(); return L.find(R => R.id === ySel.id) || L[0] || null; }
const whoName = k => (FIGHTERS[k] || { name: 'Straw dummy' }).name;   // the Home-Run Contest is played against somebody who is no fighter
function replayTitle(R) { return replayWho(R, whoName); }
export function showReplays() {   // (exact name) refreshScreen's part for this screen
  if (!shelfOf) readShelf(); const L = shownReplays(), R = chosenReplay(), T = (id, t) => { const e = $(id); if (e) e.textContent = t; }, nm = whoName, now = Date.now(); T('y-who', 'Fighter: ' + (ySel.who ? nm(ySel.who) : 'All')); T('y-where', 'Stage: ' + (ySel.where ? STAGES[ySel.where].name : 'All')); T('y-kept', 'Show: ' + (ySel.kept ? 'saved' : 'all')); T('y-note', ySel.note);
  T('y-none', !shelfOf ? 'Reading ...' : shelfOf.length ? 'Nothing here with these filters.' : 'No replays yet. The last 10 matches show up here by themselves.'); show('y-none', !L.length);
  for (let i = 0; i < REPLAY_ROWS; i++) { const Q = L[i], e = $('y-' + i); show('y-' + i, !!Q); if (!Q) continue; T('y-t' + i, (Q.keep ? '\u2605 ' : '') + (Q.name || replayTitle(Q))); T('y-l' + i, replayClock(Q.len)); T('y-w' + i, (Q.name ? replayTitle(Q) + ', ' : '') + (Q.mode === 'versus' ? '' : SOLO_MODES[Q.mode].name + ', ') + (Q.stage === 'own' ? (readPlan(Q.plan) || newPlan()).name : STAGES[Q.stage].name) + ', ' + replayDay(Q.at, now)); if (e && e.classList) e.classList.toggle('cur', Q === R); }
  show('y-side', !!R); if (!R) return; for (let i = 0; i < 4; i++) { const w = R.who[i], on = !!w && !!FIGHTERS[w.f]; show('y-f' + i, on); if (on) fighterPic('y-f' + i, w.f, w.alt, w.id, true); }
  const W = R.who.filter(w => R.won.includes(w.id)); T('y-info', W.length ? W.map(w => nm(w.f)).join(' and ') + (W.length > 1 ? ' win' : ' wins') : R.mode === 'versus' ? '' : SOLO_MODES[R.mode].name); T('y-keep', R.keep ? '\u2605 Saved' : 'Save');
}
function shareReplay(R) {   // (exact name) a file: through the phone's share sheet, or as a download
  const name = 'stick-melee-' + R.who.map(w => w.f).join('-') + '-' + new Date(R.at).toISOString().slice(0, 16).replace(/[T:]/g, '-') + '.json', text = replayFile(R), file = typeof File === 'function' ? new File([text], name, { type: 'application/json' }) : null;
  if (isTouch && file && navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], title: 'Stick Melee: ' + replayTitle(R) }).catch(() => {}); return; }
  const url = URL.createObjectURL(file || new Blob([text], { type: 'application/json' })), a = document.createElement('a'); a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); ySel.note = 'Saved as ' + name;
}
function takeReplay(text) {   // (exact name) a file somebody sent
  const R = readReplay(text, REPLAY_KNOWN); if (!R) { ySel.note = 'This is not a replay this version can play.'; refreshScreen(); return false; }
  shelfOf = (shelfOf || []).filter(q => q.id !== R.id).concat(R); vault.put(R); Object.assign(ySel, { who: null, where: null, kept: false }); pickReplay(R.id); ySel.note = 'Added.'; refreshScreen(); return true;
}
function shareLink(R) {   // (exact name) M5-NET-04: the whole fight in an address
  const url = linkOf(R, location.href.split(/[?#]/)[0]), done = () => { ySel.note = 'The link is copied. Whoever opens it sees the fight.'; if (screen === 'replays') refreshScreen(); }, ask = () => { if (typeof prompt === 'function') prompt('Copy this', url); }, n = typeof navigator !== 'undefined' ? navigator : {};
  if (!url) { ySel.note = 'Too long for a link. "File" has room for any length.'; return; } if (isTouch && n.share) { n.share({ title: 'Stick Melee: ' + replayTitle(R), url }).catch(() => {}); return; } if (n.clipboard && n.clipboard.writeText) n.clipboard.writeText(url).then(done, ask); else ask();
}
export let linked = null;   // (exact name) what came with the address: a replay, or false = one that this version cannot play; null = nothing
export function linkAddress() {   // (exact name) #r=... : at the start, and when a link is pasted into a page that is open already
  if (typeof location === 'undefined' || !/^#r=/.test(location.hash || '')) return; linked = readLink(location.hash, REPLAY_KNOWN) || false; if (typeof history !== 'undefined') history.replaceState(null, '', location.href.split('#')[0]); if (matchState === 'menu' && screen !== 'start') playLinked(); else refreshScreen();
}
export function playLinked() {   // (exact name) the first tap: straight into it; it lies on the shelf afterwards, like a match of one's own
  const R = linked; linked = null; if (!R) { ySel.note = 'The replay in this link cannot be played by this version.'; openScreen('replays'); return; } R.at = Date.now(); toShelf(R); Object.assign(ySel, { who: null, where: null, kept: false }); pickReplay(R.id); playReplay(R);
}
const withReplay = f => () => { const R = chosenReplay(); if (R) f(R); if (screen === 'replays') refreshScreen(); };
export function wireCinema() {   // once, when the page is there: its buttons and listeners
  bindTap('m-replays', () => { ySel.note = ''; openScreen('replays'); });
  bindTap('y-back', () => openScreen('more'));
  bindTap('y-who', () => { ySel.who = cycle([null, ...FIGHTER_KEYS], ySel.who); refreshScreen(); });
  bindTap('y-where', () => { ySel.where = cycle([null, ...STAGE_KEYS], ySel.where); refreshScreen(); });
  bindTap('y-kept', () => { ySel.kept = !ySel.kept; refreshScreen(); });
  for (let i = 0; i < REPLAY_ROWS; i++) bindTap('y-' + i, () => { const R = shownReplays()[i]; if (!R) return; if (ySel.id === R.id) playReplay(R); else pickReplay(R.id); });   // the first tap chooses, the second one plays
  bindTap('y-play', withReplay(R => playReplay(R)));
  bindTap('y-keep', withReplay(R => { R.keep = !R.keep; ySel.id = R.id; vault.put(R); }));
  bindTap('y-share', withReplay(shareReplay));
  bindTap('y-link', withReplay(shareLink));
  bindTap('y-clip', withReplay(R => { playReplay(R); cinemaSeek(R.len); openClip(); }));   // the last seconds: how it ended
  bindTap('d-clip-go', openClip); bindTap('d-c-secs', clipSecs); bindTap('d-c-shape', clipShape); bindTap('d-c-film', () => startClip('film')); bindTap('d-c-gif', () => startClip('gif')); bindTap('d-c-save', saveClip); bindTap('d-c-share', shareClip); bindTap('d-c-stop', closeClip);
  if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('hashchange', linkAddress);
  bindTap('y-del', withReplay(R => { if (typeof confirm === 'function' && !confirm('Delete this replay?')) return; shelfOf = shelfOf.filter(q => q !== R); vault.del(R.id); if (lastReel === R) lastReel = null; ySel.id = null; }));
  bindTap('y-name', withReplay(R => { const t = typeof prompt === 'function' ? prompt('A name for this replay', R.name || replayTitle(R)) : null; if (t === null) return; R.name = t.replace(/\s+/g, ' ').trim().slice(0, 40); R.keep = true; vault.put(R); }));
  bindTap('y-open', () => $('y-file').click());
  $('y-file').addEventListener('change', e => { const f = e.target.files && e.target.files[0]; if (f) f.text().then(takeReplay); e.target.value = ''; });
  bindTap('o-save', () => { if (!lastReel) return; lastReel.keep = true; vault.put(lastReel); $('o-save').textContent = '\u2605 Replay saved'; });
  bindTap('d-exit', () => leaveCinema());
  bindTap('d-play', () => cinemaPlay());
  bindTap('d-less', () => cinemaSeek(cinema.t - 600));
  bindTap('d-more', () => cinemaSeek(cinema.t + 600));
  bindTap('d-step', () => cinemaStep(1));
  bindTap('d-speed', () => cinemaSpeed());
  bindTap('d-inputs', () => { cinema.inputs = !cinema.inputs; refreshCinema(); });
  bindTap('d-boxes', () => { debugHitboxesTo(!debugHitboxes); refreshCinema(); });
  bindTap('d-cam', () => cinemaCam());
  { const line = $('d-line'), to = e => { const R = line.getBoundingClientRect(); cinemaSeek((e.clientX - R.left) / R.width * cinema.rec.len); }; line.addEventListener('pointerdown', e => { if (!cinema.on) return; cinema.drag = { id: e.pointerId, line: true }; if (line.setPointerCapture) line.setPointerCapture(e.pointerId); to(e); }); line.addEventListener('pointermove', e => { if (cinema.drag && cinema.drag.line && cinema.drag.id === e.pointerId && cinema.goal < 0) to(e); }); ['pointerup', 'pointercancel'].forEach(k => line.addEventListener(k, () => { cinema.drag = null; })); }
  { const F = new Map(); canvas.addEventListener('pointerdown', e => { if (!cinema.on && !photo.on) return; cinema.idle = 0; refreshCinema(); F.set(e.pointerId, [e.clientX, e.clientY]); });   // the free camera: one finger (or the mouse) moves it, two zoom, the wheel zooms
    canvas.addEventListener('pointermove', e => { if (!cinema.on && !photo.on) return; cinema.idle = 0; const a = F.get(e.pointerId); if (!a) return; const L = [...F.values()], gap = () => { const [p, q] = [...F.values()]; return Math.hypot(p[0] - q[0], p[1] - q[1]) || 1; }, was = L.length > 1 ? gap() : 1, dx = a[0] - e.clientX, dy = a[1] - e.clientY; if (!photo.on && !cinema.cam && L.length < 2 && Math.hypot(dx, dy) < 6) return; F.set(e.pointerId, [e.clientX, e.clientY]); panCinema(dx / L.length, dy / L.length, L.length > 1 ? was / gap() : 1); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(k => canvas.addEventListener(k, e => F.delete(e.pointerId))); canvas.addEventListener('wheel', e => { if (!cinema.on && !photo.on) return; e.preventDefault(); panCinema(0, 0, e.deltaY > 0 ? 1.1 : 0.9); }, { passive: false }); }
}
