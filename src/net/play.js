// An online match: two devices that play the same one, guess, go back, mend; and those who look on.
import { Math } from '../sim/exact.js';
import { DESYNC_N } from '../data/const.js';
import { FIGHTERS } from '../data/fighters.js';
import { HUD_FACE } from '../data/hud.js';
import { ITEM_TYPES } from '../data/items.js';
import { tapes } from '../sim/tape.js';
import { frameTo, inState, lineup, matchFrames, matchState, mkInState, players, settings, simEvents, simEventsTo, touch } from '../sim/world.js';
import { simStep } from '../sim/match.js';
import { restore, restoreFrom, snapshot, snapshotRing, stateHash } from '../sim/snapshot.js';
import { stepFlair } from '../render/figure.js';
import { presentEvents, takeBack } from '../render/effects.js';
import { stepFollow } from '../render/view.js';
import { newEcho } from './echo.js';
import { gameName } from './hall.js';
import { cleanPick, WAIT_AWAY, WAIT_END, WAIT_SAY } from './lobby.js';
import { DUEL, newDuel } from './rollback.js';
import { fromText64, toText64 } from './seal.js';
import { drainTouch, sampleP1Input } from '../input/hands.js';
import { readReplay, replayFile } from '../ui/replays.js';
import { ctx, isTouch, padConnected } from '../ui/page.js';
import { cinema, net, newReel, PRESENT, reel, screen, seriesTo } from '../ui/now.js';
import { openMenu, startMatch } from '../ui/flow.js';
import { showOver } from '../ui/ending.js';
import { cinemaSeek, drawCinemaInputs, keepReel, lastReelTo, matchPrint, playReplay, reelCopy, refreshCinema, stepAside, stepBack } from '../ui/cinema.js';
import { farName, hall, lobby, NET_KNOWN, netVersion, REPLAY_KNOWN, tellFar } from '../ui/lounge.js';
import { openScreen, refreshScreen } from '../ui/rooms.js';

const desync = { on: false, ring: [], n: 0, dump: null };   // M4-DET-07b (exact name): debug only; on = keep the last DESYNC_N updates (rollback turns it on later)
export function desyncTick() {   // M4-DET-07b (exact name): after every live update: what everybody pressed and the state hash, in a ring
  if (!desync.on) return;
  if (desync.n && desync.ring[(desync.n - 1) % DESYNC_N].f > matchFrames) desync.n = 0;   // a new match: start over
  const e = desync.ring[desync.n % DESYNC_N] || (desync.ring[desync.n % DESYNC_N] = {});
  e.f = matchFrames; e.h = stateHash(); e.inputs = players.map(p => Object.assign({}, p.input)); desync.n++;
}
function desyncCheck(f, h) {   // M4-DET-07b (exact name): a peer's hash h for update f; a different one makes the report (desync.dump), else null
  const e = desync.ring.slice(0, Math.min(desync.n, DESYNC_N)).find(x => x.f === f); if (!e || e.h === h) return null;
  const inputs = []; for (let i = Math.max(0, desync.n - DESYNC_N); i < desync.n; i++) inputs.push(Object.assign({}, desync.ring[i % DESYNC_N]));
  return (desync.dump = { frame: f, mine: e.h, theirs: h, inputs, snap: snapshot() });
}
function desyncFile(d) {   // M4-DET-07b (exact name): the report as JSON text, saved as a file on this device when the page can (never uploaded, owner decision 12)
  const text = JSON.stringify(d);
  try { if (typeof Blob !== 'undefined' && typeof URL !== 'undefined' && document.createElement) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = 'stick-melee-desync-' + d.frame + '.json'; a.click(); } } catch (e) {}
  return text;
}
// A match between two places. Each game plays all of it from the presses of both (src/net/rollback.js); nothing else is sent, so both must begin in the same state and stay in it.
const NET_SEAT = { keys: '1p', pad: 0, touch: true };   // whoever plays here has all the controls of this device, first player or second
export function netMatch(M, send) {   // (exact name) both sides call it with the same M = { slots, rules, stage, seed, round, wear } and their own me, delay; send = where the packets go
  const [a, b] = M.slots; stepBack(); stepAside({ p1: a.f, p2: b.f, alt1: a.alt, alt2: b.alt, players: 2, level: 1, stage: M.stage, hazards: M.rules.hazards === true, items: M.rules.items, chargeToggle: false, autoLCancel: false });   // M4-NET-07: nobody has help from the settings
  Object.assign(net, { live: true, me: M.me, seed: M.seed >>> 0, echo: newEcho(), sense: mkInState(), slot: [], log: [], show: [], glide: [], marks: [], done: false, heardAt: performance.now(), askAt: -9999, word: '', send, from: 0, mended: 0, wait: 0, due: '', parts: [], M }); startMatch({ slots: M.slots.map(q => ({ f: q.f, alt: q.alt, cpu: false, lv: 0, team: -1 })), rules: M.rules, stage: M.stage, countdown: M.countdown });
  frameTo(0); touch.attackQueued = touch.specialQueued = 0; inState.forEach((q, i) => { inState[i] = mkInState(); }); lineup.seats.forEach(q => { q.touch = false; }); (M.wear || []).forEach((w, i) => { players[i].hat = w.hat || null; players[i].trailSet = w.trail || null; }); net.reel = Object.assign(reel, { frame: 0 }); newReel(null);
  netDuel(M.round);
}
function netDuel(round) {   // (exact name)
  net.duel = newDuel({ me: net.me, size: tapes.size, blank: tapes.still, next: tapes.follow, fit: tapes.fit, now: () => Math.round(performance.now()), save: i => { net.slot[i] = snapshotRing(); }, load: netBack, step: netStep, confirm: netSure }, { delay: net.M.delay, round });
}
function netPress() { const p = players[net.me]; net.hand.shielding = p.shielding; sampleP1Input(net.hand, net.me, NET_SEAT, net.sense); drainTouch(p); return tapes.pack(net.hand.input); }   // (exact name) what is pressed on this device now
function netStep(B, k, again) {   // (exact name) update k of the match with both players' presses; again = it has been played before with a wrong guess
  const live = matchState === 'playing', L = net.log[k & 63] || (net.log[k & 63] = {}); net.into = B; net.read[0] = net.read[1] = false; simStep();
  Object.assign(L, { live, a: net.read[0] ? B[0] : null, b: net.read[1] ? B[1] : null, print: live && (net.from + k + 1) % 120 === 0 ? matchPrint() : 0, over: live && matchState === 'gameOver' }); net.show.push(...net.echo.pass(simEvents, k, again)); simEventsTo([]);
}
function netBack(i, k) {   // (exact name) the state before update k again, from slot i; what belongs to this device or to the picture alone stays as it is
  net.echo.back(k);
  const Q = [touch.attackQueued, touch.specialQueued], P = players.map(q => [q.hpShown, q.hpTarget, q.hpRoll, q.hudShake]); restoreFrom(net.slot[i]); [touch.attackQueued, touch.specialQueued] = Q;
  players.forEach((q, j) => { ['hpShown', 'hpTarget', 'hpRoll', 'hudShake'].forEach((n, m) => { if (P[j][m] === undefined) delete q[n]; else q[n] = P[j][m]; }); });
}
function netSure(k) {   // (exact name) update k is final: into the recording; the last one ends the match
  const L = net.log[k & 63], T = net.reel, n = net.from + k + 1; if (!L.live) return; if (T) { T.t++; [L.a, L.b].forEach((b, i) => { if (b) tapes.add(T.tapes[i] || (T.tapes[i] = tapes.blank()), tapes.unpack(b)); }); } if (n % 120 === 0) { if (T) T.prints.push(L.print); netSum(n, L.print, 0); } if (L.over) net.done = true; if (T && net.guests.length) netFeed(L); else net.feed = null;
}
export function netTick() {   // (exact name) in place of update() while an online match runs
  if (net.due) { const d = net.due; net.due = ''; if (d === 'stop') { tellFar({ t: 'odd', end: true }); netStop(NET_ODD); return; } netRepair(); }
  if (net.wait) { if (performance.now() - net.wait > 9000) { tellFar({ t: 'odd', end: true }); netStop(NET_ODD); } else net.word = 'Setting the match right ...'; return; }
  const D = net.duel, was = players.map(q => [q.x, q.y]), n = D.stats.undone; net.glide = net.glide.map(g => (g && g.t > 1 ? { x: g.x, y: g.y, t: g.t - 1 } : null)); D.mend(); if (D.stats.undone > n) netGlide(was);
  const went = D.tick(netPress); takeBack(net.echo.gone(D.update)); simEventsTo(net.show); net.show = []; presentEvents(); if (went && PRESENT.on) { stepFollow(); stepFlair(players); } net.send(D.packet()); if (net.done) netOver(); else netWatch();
}
function netGlide(was) {   // M4-NET-12 (exact name): the match went back and came out elsewhere: whoever is more than 8 away from where he was drawn slides over in three updates instead of jumping. Only the picture: the match knows nothing of it
  net.marks.push([performance.now(), net.duel.stats.last]); if (net.marks.length > 600) net.marks.shift();
  players.forEach((q, i) => { const g = net.glide[i], x = was[i][0] - q.x + (g ? g.x * g.t / 4 : 0), y = was[i][1] - q.y + (g ? g.y * g.t / 4 : 0), d = Math.hypot(x, y); if (d > 8 && d < 200) net.glide[i] = { x, y, t: 3 }; });
}
function netNumbers() {   // M4-NET-13 (exact name): what the line is like, in the words of the overlay
  const now = performance.now(), S = net.duel.stats, L = net.marks.filter(m => now - m[0] < 10000); return [Math.round(S.ping) + ' ms', 'lost ' + Math.round(S.lost * 100) + '%', 'back ' + (L.length / 10).toFixed(1) + '/s, up to ' + L.reduce((a, m) => Math.max(a, m[1]), 0), 'delay ' + (net.duel.given - net.duel.update + 1)];
}
export function drawNetNumbers() { ctx.save(); ctx.font = '700 13px ' + HUD_FACE; ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(11, 14, 34, 0.72)'; const L = netNumbers(); ctx.fillRect(8, 8, 128, 12 + L.length * 16); ctx.fillStyle = '#8ff0c0'; L.forEach((t, i) => ctx.fillText(t, 16, 25 + i * 16)); ctx.restore(); if (!isTouch || padConnected) drawCinemaInputs(); }   // (exact name) Online > Numbers; what both press only where no buttons are in the way
function netOver() {   // (exact name) this side knows every press of the match: the results. The other side may still wait for the last ones: they go out for another second
  net.live = false; newReel(net.reel); net.reel = null; if (reel) keepReel(); else lastReelTo(null); showOver(); const D = net.duel, send = net.send; let n = 20; const more = () => { if (net.duel !== D || n-- <= 0) return; send(D.packet()); setTimeout(more, 50); }; more();
}
function netWatch() {   // (exact name) once per update: is the other side still there?
  const now = performance.now(), quiet = now - net.heardAt; net.word = now - net.askAt < 2500 ? 'Press again to give up' : quiet > WAIT_SAY ? 'Waiting for ' + farName() + ' ...' : ''; if (quiet > (lobby.away ? WAIT_AWAY : WAIT_END)) { lobby.state = ''; hall.stop('left'); netStop(farName() + ' is gone: no result.'); }
}
export function netAsk() { const now = performance.now(); if (now - net.askAt < 2500) { tellFar({ t: 'quit' }); netStop('You gave up: no result.'); } else net.askAt = now; }   // (exact name) pause, Escape or Start in an online match
export function netStop(note) { seriesTo(null); tellGuests({ t: 'stop' }); lobby.note = note; openMenu(); openScreen(hall && hall.line ? 'lobby' : 'online'); }   // (exact name) the match ends without a result
export const NET_ODD = 'The two games no longer showed the same match, so it was stopped: no result.';
export function netSum(k, h, who) {   // (exact name) every two seconds of the match both sides compare a checksum of it; who: 0 = this side's, 1 = the other's
  const S = lobby.sums[k] || (lobby.sums[k] = []); S[who] = h; if (!who) tellFar({ t: 'sum', k, h, n: net.mended }); if (S[0] === undefined || S[1] === undefined) return; delete lobby.sums[k]; if (S[0] !== S[1]) netOdd();
}
// M4-NET-14: two games that no longer show the same match are set right: the host's counts. It sends the state after the last update that both have pressed for, and both go on from there. The third time in one match it is stopped.
export function netOdd() {   // (exact name)
  if (!net.live || net.done || net.wait || net.due) return; lobby.sums = {}; if (net.mended >= 2) net.due = 'stop'; else if (net.me === 0) net.due = 'mend'; else {   // at the start of the next update: the duel may be in the middle of one
    net.wait = performance.now(); net.parts = []; tellFar({ t: 'odd', n: net.mended }); }
}
function netRepair() {   // (exact name) the host's side
  const D = net.duel, size = 12000; D.mend(); const at = D.sure + 1; if (at < D.update) restoreFrom(net.slot[at % DUEL.slots]); const s = JSON.stringify(snapshot()), n = Math.ceil(s.length / size), f = net.from + at; for (let i = 0; i < n; i++) tellFar({ t: 'state', i, n, f, r: net.mended, s: s.slice(i * size, (i + 1) * size) }); netResume(s, f);
}
export function netPart(o) {   // (exact name) the other side gets it in pieces
  if (net.me !== 1 || o.r !== net.mended || !Number.isInteger(o.n) || o.n < 1 || o.n > 40 || !Number.isInteger(o.i) || o.i < 0 || o.i >= o.n || !Number.isInteger(o.f) || o.f < 0 || typeof o.s !== 'string') return; if (o.i === 0) net.parts = []; net.parts[o.i] = o.s; if (o.i < o.n - 1) return;
  let ok = false; try { ok = Array.from({ length: o.n }, (_, i) => typeof net.parts[i] === 'string').every(Boolean) && netResume(net.parts.join(''), o.f); } catch (e) { /* damaged */ } if (!ok) { tellFar({ t: 'odd', end: true }); netStop(NET_ODD); }
}
function netResume(text, from) {   // (exact name) both sides read the same text, so that both stand at exactly the same numbers; a state that cannot be one of this match is refused
  const S = JSON.parse(text), num = v => Number.isFinite(v), list = k => Array.isArray(S[k]) && S[k].length < 200, was = players.map(q => [q.x, q.y]);
  if (!['players', 'projectiles', 'items', 'platforms', 'cpuRng', 'inState'].every(list) || S.players.length !== players.length || !S.players.every((p, i) => p && p.id === players[i].id && FIGHTERS[p.fighter] && ['x', 'y', 'vx', 'vy', 'hp', 'stocks'].every(k => num(p[k]))) || !S.items.every(q => q && ITEM_TYPES[q.type]) || !S.platforms.every(q => q && num(q.x + q.y + q.w)) || !num(S.itemRng) || S.matchState !== 'playing' || !num(S.matchFrames)) return false;
  S.touchQ = [touch.attackQueued, touch.specialQueued]; restore(S); if (net.me === 1) net.reel = null; Object.assign(net, { from, wait: 0, parts: [], echo: newEcho(), slot: [], log: [], show: [], word: '', heardAt: performance.now(), mended: net.mended + 1 }); lobby.sums = {}; netDuel(net.M.round + 101 * net.mended); netGlide(was); return true;   // the replay stays with the host: his match is the one that was played
}
// ---- watching (M4-NET-09): while two play, others may look on. The host tells each of them how the match began and what was pressed up to now, then four times a second what has become final since; their game plays it as a replay that is still growing. Nobody waits for them, and they learn only the host's address
export const WATCHERS = 6, WATCH_BEHIND = 60;   // (exact names) how many may watch one game; how many updates behind they see it
export const mayWatch = () => (lobby.code ? settings.seenCode !== false : settings.seenOpen === true);   // (exact name) a private game: whoever has the code, unless the host says no; an open one: only when he says yes
export function tellGuests(o) { net.guests.forEach(g => g.X.say(o)); }
export function netGuest(X, o) {   // (exact name) from src/net/hall.js: somebody who watches is here (null), says something, or is gone (false)
  if (o === null) { net.guests.push({ X, on: false }); X.say(netStand()); } else if (o === false) net.guests = net.guests.filter(g => g.X !== X); else { if (o.t === 'hi' && o.v !== netVersion()) { X.say({ t: 'old' }); X.close('left'); } return; }
  lobby.seen = net.guests.length; tellFar({ t: 'seen', n: lobby.seen }); if (screen === 'lobby') refreshScreen();
}
export function netStand() { return { t: 'stand', v: netVersion(), p: [Object.assign({ id: hall.id }, lobby.mine), Object.assign({}, lobby.far, { name: undefined })] }; }   // who plays here
function netFeed(L) {   // (exact name) the host: one more update is final. Every 15 of them, and the last one, go out together
  const T = net.reel, F = net.feed; if (F) [L.a, L.b].forEach((b, i) => { if (b) F.p[i].push(...b); }); if (T.t % 15 && !L.over) return;
  if (F) { const o = { t: 'on', r: net.M.round, at: T.t, a: toText64(F.p[0]), b: toText64(F.p[1]), q: T.prints.slice(F.n), end: !!L.over }; net.guests.forEach(g => { if (g.on) g.X.say(o); }); } net.feed = { p: [[], []], n: T.prints.length };
  net.guests.forEach(g => { if (g.on) return; g.on = true; const R = reelCopy(T, 1, Date.now()), s = replayFile(Object.assign(R, { who: R.who.map(({ tag, ...w }) => (tag && lobby.code ? { ...w, tag } : w)), tapes: R.tapes.map(B => B || new Uint8Array(0)) })), size = 12000, n = Math.ceil(s.length / size); for (let i = 0; i < n; i++) g.X.say({ t: 'reel', i, n, r: net.M.round, end: !!L.over, s: s.slice(i * size, (i + 1) * size) }); });
}
export function netSeen(o) {   // (exact name) the one who watches: what the host tells
  const C = cinema, live = C.on && C.rec.watch ? C.rec.live : null;
  if (o.t === 'stand') { if (o.v !== netVersion()) { netOld(); return; } lobby.state = 'watch'; lobby.two = (Array.isArray(o.p) ? o.p : []).slice(0, 2).map(q => Object.assign(cleanPick(q, NET_KNOWN), { name: gameName(String(q && q.id).slice(0, 12)) })); if (screen === 'lobby') refreshScreen(); return; }
  if (o.t === 'old') { netOld(); return; } if (o.t === 'bye') { hall.stop('gone'); return; }
  if (o.t === 'reel') {
    if (!Number.isInteger(o.n) || o.n < 1 || o.n > 400 || !Number.isInteger(o.i) || o.i < 0 || o.i >= o.n || typeof o.s !== 'string') return; if (o.i === 0) net.parts = []; net.parts[o.i] = o.s; if (o.i < o.n - 1) return; const text = Array.from({ length: o.n }, (_, i) => net.parts[i] || '').join(''); net.parts = [];
    const R = readReplay(text, REPLAY_KNOWN); if (!R || R.mode !== 'versus') return; Object.assign(R, { watch: true, live: o.end ? null : { r: o.r } }); playReplay(R); cinemaSeek(R.len - WATCH_BEHIND); return;
  }
  if (!live) return; if (o.t === 'stop') { C.rec.live = null; C.said = 'That match was stopped. The next one comes on by itself.'; refreshCinema(); return; } if (o.t !== 'on' || o.r !== live.r || !Number.isInteger(o.at) || o.at < C.rec.len || o.at > C.rec.len + 600) return;
  try { [o.a, o.b].forEach((t, i) => { const B = fromText64(String(t).slice(0, 9000)), n = B.length - B.length % tapes.size, D = C.data[i] || new Uint8Array(0), N = new Uint8Array(D.length + n); N.set(D); for (let k = 0; k < n; k += tapes.size) N.set(tapes.fit(B.subarray(k, k + tapes.size)), D.length + k); C.data[i] = N; }); } catch (e) { return; }
  C.rec.len = o.at; if (Array.isArray(o.q)) C.rec.prints.push(...o.q.slice(0, 6).map(v => v >>> 0)); if (o.end === true) { C.rec.live = null; C.said = 'The next match comes on by itself.'; }
}
export function leaveWatch() { const L = lobby.state; lobby.state = ''; if (L && hall) hall.stop('left'); openMenu(); openScreen('online'); }   // (exact name)
export function netOld() { lobby.state = ''; hall.stop('left'); lobby.note = 'The two of you have different versions of the game. Both reload the page, then it works.'; openScreen('online'); }
