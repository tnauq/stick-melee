// An online match: two to four devices that play the same one, guess, go back, mend; what happens when one of them is gone; and those who look on.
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
import { WAIT_AWAY, WAIT_END, WAIT_SAY } from './lobby.js';
import { fightOver, lobby, REPLAY_KNOWN, tellFeeds, tellHost, watching } from './party.js';
import { DUEL, newDuel } from './rollback.js';
import { fromText64, toText64 } from './seal.js';
import { drainTouch, sampleP1Input } from '../input/hands.js';
import { readReplay, replayFile } from '../ui/replays.js';
import { ctx, isTouch, padConnected } from '../ui/page.js';
import { cinema, net, newReel, PRESENT, reel, seriesTo } from '../ui/now.js';
import { openMenu, startMatch } from '../ui/flow.js';
import { showOver } from '../ui/ending.js';
import { cinemaSeek, drawCinemaInputs, keepReel, lastReelTo, matchPrint, playReplay, reelCopy, refreshCinema, stepAside, stepBack } from '../ui/cinema.js';
import { openScreen } from '../ui/rooms.js';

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
// A match between two to four places. Each game plays all of it from the presses of all (src/net/rollback.js); nothing else is sent, so all must begin in the same state and stay in it. A seat = the place in the line-up, 0 to 3.
const NET_SEAT = { keys: '1p', pad: 0, touch: true };   // whoever plays here has all the controls of this device, whichever seat is his
export function netMatch(M, send) {   // (exact name) everybody calls it with the same M = { slots, rules, stage, seed, round, wear, who (their numbers in the room), names } and with his own me (his seat) and delay; send(seat, bytes) = where the packets go
  const [a, b] = M.slots, now = performance.now(); stepBack(); stepAside({ p1: a.f, p2: b.f, alt1: a.alt, alt2: b.alt, players: 2, level: 1, stage: M.stage, hazards: M.rules.hazards === true, items: M.rules.items, chargeToggle: false, autoLCancel: false });   // M4-NET-07: nobody has help from the settings
  Object.assign(net, { live: true, me: M.me, seat: M.me, seed: M.seed >>> 0, echo: newEcho(), sense: mkInState(), slot: [], log: [], show: [], glide: [], marks: [], done: false, heard: M.slots.map(() => now), away: [], askAt: -9999, word: '', said: ['', 0], send, from: 0, mended: 0, due: '', parts: [], sums: {}, chief: 0, lost: [], out: [], had: {}, why: {}, feed: null, M });
  startMatch({ slots: M.slots.map(q => ({ f: q.f, alt: q.alt, cpu: false, lv: 0, team: q.team })), ff: M.rules.ff === true, rules: M.rules, stage: M.stage, plan: M.plan, countdown: M.countdown });
  frameTo(0); touch.attackQueued = touch.specialQueued = 0; inState.forEach((q, i) => { inState[i] = mkInState(); }); lineup.seats.forEach(q => { q.touch = false; }); (M.wear || []).forEach((w, i) => { players[i].hat = w.hat || null; players[i].trailSet = w.trail || null; }); net.reel = Object.assign(reel, { frame: 0 }); newReel(null);
  netDuel(M.round);
}
function netDuel(round) {   // (exact name)
  net.duel = newDuel({ me: net.seat, seats: net.M.slots.length, size: tapes.size, blank: tapes.still, leave: tapes.leave, next: tapes.follow, fit: b => tapes.fit(b), now: () => Math.round(performance.now()), save: i => { net.slot[i] = snapshotRing(); }, load: netBack, step: netStep, confirm: netSure }, { delay: net.M.delay, round }); net.out.forEach(i => net.duel.leave(i, -1));
}
function netPress() { const p = players[net.seat]; net.hand.shielding = p.shielding; sampleP1Input(net.hand, net.seat, NET_SEAT, net.sense); drainTouch(p); return tapes.pack(net.hand.input); }   // (exact name) what is pressed on this device now
function netStep(B, k, again) {   // (exact name) update k of the match with everybody's presses; again = it has been played before with a wrong guess
  const live = matchState === 'playing', L = net.log[k & 63] || (net.log[k & 63] = { p: [] }), n = B.length; net.into = B; net.read.length = L.p.length = n; for (let i = 0; i < n; i++) net.read[i] = false; simStep(); for (let i = 0; i < n; i++) L.p[i] = net.read[i] ? B[i] : null;
  L.live = live; L.print = live && (net.from + k + 1) % 120 === 0 ? matchPrint() : 0; L.over = live && matchState === 'gameOver'; net.show.push(...net.echo.pass(simEvents, k, again)); simEventsTo([]);
}
function netBack(i, k) {   // (exact name) the state before update k again, from slot i; what belongs to this device or to the picture alone stays as it is
  net.echo.back(k);
  const Q = [touch.attackQueued, touch.specialQueued], P = players.map(q => [q.hpShown, q.hpTarget, q.hpRoll, q.hudShake]); restoreFrom(net.slot[i]); [touch.attackQueued, touch.specialQueued] = Q;
  players.forEach((q, j) => { ['hpShown', 'hpTarget', 'hpRoll', 'hudShake'].forEach((n, m) => { if (P[j][m] === undefined) delete q[n]; else q[n] = P[j][m]; }); });
}
function netSure(k) {   // (exact name) update k is final: into the recording; the last one ends the match
  const L = net.log[k & 63], T = net.reel, n = net.from + k + 1; if (!L.live) return; if (T) { T.t++; L.p.forEach((b, i) => { if (b) tapes.add(T.tapes[i] || (T.tapes[i] = tapes.blank()), tapes.unpack(b)); }); } if (n % 120 === 0) { if (T) T.prints.push(L.print); netSum(n, L.print, net.seat); } if (L.over) net.done = true; if (T && watching().length) netFeed(L); else net.feed = null;
}
export function netTick() {   // (exact name) in place of update() while an online match runs
  if (net.due) { const d = net.due; net.due = ''; if (d === 'stop') { netEach({ t: 'odd', end: true }); netStop(NET_ODD); return; } netRepair(); }
  const D = net.duel, was = players.map(q => [q.x, q.y]), n = D.stats.undone; net.glide = net.glide.map(g => (g && g.t > 1 ? { x: g.x, y: g.y, t: g.t - 1 } : null)); D.mend(); if (D.stats.undone > n) netGlide(was);
  const went = D.tick(netPress); takeBack(net.echo.gone(D.update)); simEventsTo(net.show); net.show = []; presentEvents(); if (went && PRESENT.on) { stepFollow(); stepFlair(players); } netPost(); if (net.done) netOver(); else netWatch();
}
function netPost() { net.M.slots.forEach((q, i) => { const B = i === net.seat ? null : net.duel.packet(i); if (B) net.send(i, B); }); }   // (exact name) to each of the others what he has not got yet; also for a second after the end, when this one may be back in the menu already
export function netTake(seat, B) { if (net.duel && seat >= 0 && seat !== net.seat && net.duel.take(B, seat)) net.heard[seat] = performance.now(); }   // (exact name) presses of somebody
function netGlide(was) {   // M4-NET-12 (exact name): the match went back and came out elsewhere: whoever is more than 8 away from where he was drawn slides over in three updates instead of jumping. Only the picture: the match knows nothing of it
  net.marks.push([performance.now(), net.duel.stats.last]); if (net.marks.length > 600) net.marks.shift();
  players.forEach((q, i) => { const g = net.glide[i], x = was[i][0] - q.x + (g ? g.x * g.t / 4 : 0), y = was[i][1] - q.y + (g ? g.y * g.t / 4 : 0), d = Math.hypot(x, y); if (d > 8 && d < 200) net.glide[i] = { x, y, t: 3 }; });
}
function netNumbers() {   // M4-NET-13 (exact name): what the line is like, in the words of the overlay; with several the slowest and the worst
  const now = performance.now(), S = net.duel.stats, L = net.marks.filter(m => now - m[0] < 10000); return [Math.round(S.ping) + ' ms', 'lost ' + Math.round(S.lost * 100) + '%', 'back ' + (L.length / 10).toFixed(1) + '/s, up to ' + L.reduce((a, m) => Math.max(a, m[1]), 0), 'delay ' + (net.duel.given - net.duel.update + 1)];
}
export function drawNetNumbers() { ctx.save(); ctx.font = '700 13px ' + HUD_FACE; ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(11, 14, 34, 0.72)'; const L = netNumbers(); ctx.fillRect(8, 8, 128, 12 + L.length * 16); ctx.fillStyle = '#8ff0c0'; L.forEach((t, i) => ctx.fillText(t, 16, 25 + i * 16)); ctx.restore(); if (!isTouch || padConnected) drawCinemaInputs(); }   // (exact name) Online > Numbers; what everybody presses only where no buttons are in the way
function netOver() {   // (exact name) this side knows every press of the match: the results. The others may still wait for the last ones: they go out for another second
  net.live = false; newReel(net.reel); net.reel = null; if (reel) keepReel(); else lastReelTo(null); fightOver(); showOver(); const D = net.duel; let n = 20; const more = () => { if (net.duel !== D || n-- <= 0) return; netPost(); setTimeout(more, 50); }; more();
}
// ---- somebody is gone (M5-NET-02). With only two there is no match any more. With more a CPU of level 5 takes his seat, after the same update in every game: the one with the lowest seat, the chief, asks the others what they have got of his presses,
// puts the last ones together, and tells everybody up to which update they count. If the chief goes, the next one takes over and says once more what was settled.
export function netName(i) { return (net.M && net.M.names && net.M.names[i]) || 'The other one'; }   // (exact names)
export function netAlive() { return net.M.slots.map((q, i) => i).filter(i => !net.lost.includes(i) && !net.out.includes(i)); }
const netChief = () => netAlive()[0];
export function netSay(seat, o) { if (net.M.tell && seat !== net.seat) net.M.tell(seat, Object.assign({ r: net.M.round, m: net.mended }, o)); }   // something about this match that must arrive
function netEach(o) { netAlive().forEach(i => netSay(i, o)); }
function netWatch() {   // (exact name) once per update: are the others still there?
  const now = performance.now(), L = netAlive().filter(i => i !== net.seat), slow = L.reduce((a, i) => (a < 0 || net.heard[i] < net.heard[a] ? i : a), -1), quiet = slow < 0 ? 0 : now - net.heard[slow], who = net.lost.length ? net.lost[0] : quiet > WAIT_SAY ? slow : -1;
  net.word = now - net.askAt < 2500 ? 'Press again to give up' : who >= 0 ? 'Waiting for ' + netName(who) + ' ...' : now < net.said[1] ? net.said[0] : ''; if (quiet > (net.away[slow] && net.M.slots.length === 2 ? WAIT_AWAY : WAIT_END)) netLost(slow, 'is gone');
}
export function netLost(d, why) {   // (exact name) seat d will not come back; why = 'is gone' | 'has left' | 'gave up'
  if (!net.duel || !net.M || d < 0 || d === net.seat || net.lost.includes(d) || net.out.includes(d)) return; net.lost.push(d); net.why[d] = why; if (net.live && netAlive().length < 2) { netSay(d, { t: 'out' }); netStop(netName(d) + ' ' + why + ': no result.'); return; }
  if (netChief() === net.seat) netAskAll(); else netSay(netChief(), { t: 'lost', d, why });
}
function netAskAll() {   // (exact name) the chief: who has got what of the lost ones' presses?
  if (net.chief !== net.seat) { net.chief = net.seat; net.out.forEach(d => { const h = net.duel.had(d); netEach({ t: 'gone', d, k: h.k, s: toText64(h.B), why: net.why[d] }); }); }
  net.lost.forEach(d => { if (net.had[d]) return; net.had[d] = []; net.had[d][net.seat] = net.duel.had(d); netEach({ t: 'drop', d, why: net.why[d] }); }); netSettle();
}
function netSettle() {   // (exact name) the chief: everybody has answered: the longest list counts
  net.lost.slice().forEach(d => { const H = net.had[d], L = netAlive(); if (!H || !L.every(i => H[i])) return; const h = L.map(i => H[i]).find(q => q.end) || L.map(i => H[i]).reduce((a, q) => (q.k > a.k ? q : a)); netEach({ t: 'gone', d, k: h.k, s: toText64(h.B), why: net.why[d] }); netGoneAt(d, h.k, h.B); });
}
function netGoneAt(d, k, B) {   // (exact name) his presses count up to update k, then the CPU has his seat
  if (net.out.includes(d)) return; const fits = net.duel.leave(d, k, B); net.out.push(d); net.lost = net.lost.filter(q => q !== d); delete net.had[d]; netSay(d, { t: 'out' }); if (!net.live) return;
  net.said = [netName(d) + ' ' + (net.why[d] || 'is gone') + (players[d].stocks > 0 || lineup.teams ? ': a CPU plays on' : ''), performance.now() + 4000]; if (!fits) { if (netChief() === net.seat) netOdd(); else netSay(netChief(), { t: 'odd' }); }
}
const NET_BYE = ['is gone', 'has left', 'gave up'];
export function netHear(o, s) {   // (exact name) what one of the others says about the match; s = his seat
  const M = net.M; if (!M || !net.duel || s < 0 || s === net.seat || o.r !== M.round) return; const d = Number.isInteger(o.d) && M.slots[o.d] ? o.d : -1, why = NET_BYE.includes(o.why) ? o.why : 'is gone', now = o.m === net.mended;
  if (o.t === 'drop') { if (d < 0 || d === net.seat || !now) return; if (!net.lost.includes(d) && !net.out.includes(d)) { net.lost.push(d); net.why[d] = why; } const h = net.duel.had(d); netSay(s, { t: 'had', d, k: h.k, s: toText64(h.B), end: h.end }); return; }
  if (o.t === 'lost') { if (d < 0 || d === net.seat || (d < net.seat && performance.now() - net.heard[d] < WAIT_SAY)) return; netLost(d, why); return; }   // whoever sits before the chief is only gone when he has not heard of him either
  if (o.t === 'had') { if (d < 0 || !net.had[d] || !now || !Number.isInteger(o.k) || o.k < -1) return; const B = netBytes(o.s); if (!B || B.length > (o.k + 1) * tapes.size) return; net.had[d][s] = { k: o.k, B, end: o.end === true }; netSettle(); return; }
  if (o.t === 'gone') { if (d < 0 || d === net.seat || !now || !Number.isInteger(o.k) || o.k < -1) return; const B = netBytes(o.s); if (!B) return; net.why[d] = why; netGoneAt(d, o.k, B); return; }
  if (o.t === 'quit') { netLost(s, 'gave up'); return; } if (o.t === 'away') { net.away[s] = o.on === true; return; } if (!net.live) return;
  if (o.t === 'out') netStop(net.M.slots.length > 2 ? 'The line to the others broke: a CPU plays on for you.' : 'The line broke: no result.'); else if (o.t === 'sum') { if (now && Number.isInteger(o.k) && Number.isInteger(o.h) && o.k > net.from) netSum(o.k, o.h, s); } else if (o.t === 'odd') { if (o.end === true) netStop(NET_ODD); else if (now) netOdd(); } else if (o.t === 'state') netPart(o, s);
}
function netBytes(t) { if (typeof t !== 'string' || t.length > 2000) return null; try { const B = fromText64(t); return B.length % tapes.size ? null : B; } catch (e) { return null; } }
export function netAsk() {   // (exact name) pause, Escape or Start in an online match
  const now = performance.now(); if (now - net.askAt >= 2500) { net.askAt = now; return; } const more = netAlive().length > 2; netEach({ t: 'quit' }); if (more) tellHost({ t: 'see', on: false }); netStop(more ? 'You gave up: a CPU plays on for you.' : 'You gave up: no result.');
}
export function netStop(note) { const was = net.live; seriesTo(null); tellFeeds({ t: 'stop' }); lobby.note = note; if (was) fightOver(); openMenu(); openScreen(lobby.state === 'room' || lobby.state === 'open' ? 'lobby' : 'online'); }   // (exact name) the match ends here without a result
const NET_ODD = 'The games no longer showed the same match, so it was stopped: no result.';
export function netSum(k, h, s) {   // (exact name) every two seconds of the match everybody tells the chief a checksum of it, and he compares them with his own
  if (netChief() !== net.seat) { if (s === net.seat) netSay(netChief(), { t: 'sum', k, h }); return; } const S = net.sums[k] || (net.sums[k] = []), L = netAlive(), mine = () => S[net.seat]; S[s] = h; if (mine() === undefined) return;
  if (L.some(i => S[i] !== undefined && S[i] !== mine())) { netOdd(); return; } if (L.every(i => S[i] !== undefined)) delete net.sums[k]; for (const q of Object.keys(net.sums)) if (+q < k - 1200) delete net.sums[q];
}
// M4-NET-14: games that no longer show the same match are set right: the chief's counts. He sends the state after the last update that everybody has pressed for, and all go on from there. The third time in one match it is stopped.
export function netOdd() { if (!net.live || net.done || net.due || netChief() !== net.seat) return; net.sums = {}; net.due = net.mended >= 2 ? 'stop' : 'mend'; }   // (exact name) at the start of the next update: the duel may be in the middle of one
function netRepair() {   // (exact name) the chief's side
  const D = net.duel, size = 12000; D.mend(); const at = D.sure + 1; if (at < D.update) restoreFrom(net.slot[at % DUEL.slots]); const s = JSON.stringify(snapshot()), n = Math.ceil(s.length / size), f = net.from + at, out = net.out.slice(); for (let i = 0; i < n; i++) netEach({ t: 'state', i, n, f, out, s: s.slice(i * size, (i + 1) * size) }); netResume(s, f); net.had = {}; if (net.lost.length) netAskAll();
}
function netPart(o, s) {   // (exact name) the others get it in pieces
  if (s !== netChief() || o.m !== net.mended || !Number.isInteger(o.n) || o.n < 1 || o.n > 60 || !Number.isInteger(o.i) || o.i < 0 || o.i >= o.n || !Number.isInteger(o.f) || o.f < 0 || typeof o.s !== 'string') return; net.parts[o.i] = o.s; for (let i = 0; i < o.n; i++) if (typeof net.parts[i] !== 'string') return;
  const was = net.out; if (Array.isArray(o.out)) net.out = o.out.filter(i => Number.isInteger(i) && net.M.slots[i] && i !== net.seat); let ok = false; try { ok = netResume(net.parts.slice(0, o.n).join(''), o.f); } catch (e) { /* damaged */ } if (!ok) { net.out = was; netEach({ t: 'odd', end: true }); netStop(NET_ODD); }
}
function netResume(text, from) {   // (exact name) everybody reads the same text, so that all stand at exactly the same numbers; a state that cannot be one of this match is refused
  const S = JSON.parse(text), num = v => Number.isFinite(v), list = k => Array.isArray(S[k]) && S[k].length < 200, was = players.map(q => [q.x, q.y]);
  if (!['players', 'projectiles', 'items', 'platforms', 'cpuRng', 'inState'].every(list) || S.players.length !== players.length || !S.players.every((p, i) => p && p.id === players[i].id && FIGHTERS[p.fighter] && ['x', 'y', 'vx', 'vy', 'hp', 'stocks'].every(k => num(p[k]))) || !S.items.every(q => q && ITEM_TYPES[q.type]) || !S.platforms.every(q => q && num(q.x + q.y + q.w)) || !num(S.itemRng) || S.matchState !== 'playing' || !num(S.matchFrames)) return false;
  S.touchQ = [touch.attackQueued, touch.specialQueued]; restore(S); if (netChief() !== net.seat) net.reel = null; const now = performance.now(); Object.assign(net, { from, parts: [], echo: newEcho(), slot: [], log: [], show: [], sums: {}, heard: net.M.slots.map(() => now), mended: net.mended + 1 }); netDuel(net.M.round + 101 * net.mended); netGlide(was); return true;   // the replay stays with the chief: his match is the one that was played
}
// ---- watching (M4-NET-09): while some play, others may look on: guests of the room who have no seat in this match, or none at all. The host tells each of them how the match began and what was pressed up to now, then four times a second what has become final since;
// their game plays it as a replay that is still growing. Nobody waits for them, and they learn only the host's address.
export const WATCH_BEHIND = 60;   // (exact name) how many updates behind they see it
function netFeed(L) {   // (exact name) the host: one more update is final. Every 15 of them, and the last one, go out together
  const T = net.reel, F = net.feed, to = watching(); if (F) L.p.forEach((b, i) => { if (b) F.p[i].push(...b); }); if (T.t % 15 && !L.over) return;
  if (F) { const o = { t: 'on', r: net.M.round, at: T.t, p: F.p.map(B => toText64(B)), q: T.prints.slice(F.n), end: !!L.over }; to.forEach(g => { if (g.on) g.X.say(o); }); } net.feed = { p: L.p.map(() => []), n: T.prints.length };
  to.forEach(g => { if (g.on) return; g.on = true; const R = reelCopy(T, 1, Date.now()), s = replayFile(Object.assign(R, { who: R.who.map(({ tag, ...w }) => (tag && lobby.friend ? { ...w, tag } : w)), tapes: R.tapes.map(B => B || new Uint8Array(0)) })), size = 12000, n = Math.ceil(s.length / size); for (let i = 0; i < n; i++) g.X.say({ t: 'reel', i, n, r: net.M.round, end: !!L.over, s: s.slice(i * size, (i + 1) * size) }); });
}
export function netSeen(o) {   // (exact name) the one who watches: what the host tells
  const C = cinema, live = C.on && C.rec.watch ? C.rec.live : null, next = lobby.state === 'room' ? 'You play the next one.' : 'The next match comes on by itself.';
  if (o.t === 'reel') {
    if (net.live || !Number.isInteger(o.n) || o.n < 1 || o.n > 400 || !Number.isInteger(o.i) || o.i < 0 || o.i >= o.n || typeof o.s !== 'string') return; if (o.i === 0) net.parts = []; net.parts[o.i] = o.s; if (o.i < o.n - 1) return; const text = Array.from({ length: o.n }, (_, i) => net.parts[i] || '').join(''); net.parts = [];
    const R = readReplay(text, REPLAY_KNOWN); if (!R || R.mode !== 'versus') return; Object.assign(R, { watch: true, live: o.end ? null : { r: o.r } }); playReplay(R); cinemaSeek(R.len - WATCH_BEHIND); return;
  }
  if (!live) return; if (o.t === 'stop') { C.rec.live = null; C.said = 'That match was stopped. ' + next; refreshCinema(); return; } if (o.t !== 'on' || o.r !== live.r || !Number.isInteger(o.at) || o.at < C.rec.len || o.at > C.rec.len + 600 || !Array.isArray(o.p)) return;
  try { o.p.slice(0, C.data.length).forEach((t, i) => { const B = fromText64(String(t).slice(0, 9000)), n = B.length - B.length % tapes.size, D = C.data[i] || new Uint8Array(0), N = new Uint8Array(D.length + n); N.set(D); for (let k = 0; k < n; k += tapes.size) N.set(tapes.fit(B.subarray(k, k + tapes.size), true), D.length + k); C.data[i] = N; }); } catch (e) { return; }
  C.rec.len = o.at; if (Array.isArray(o.q)) C.rec.prints.push(...o.q.slice(0, 6).map(v => v >>> 0)); if (o.end === true) { C.rec.live = null; C.said = next; }
}
