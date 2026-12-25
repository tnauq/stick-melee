// The room (M4-NET-06, M5-NET-02): up to four people who are going to play together, and what they have agreed on. The host's game keeps the list and tells everybody whenever something in it has changed; the others tell the host what they want.
// Everybody has a number that stays his as long as he is here (the host's is 0). Who comes when all places are taken may watch (number -1), and so do those who have come in the middle of a match, until it is over. The words that go back and forth:
//   to the host: hi { v, id, p }, pick { p }, ready { on, n }, team { k }, over { r } (his match has ended), see { on } (he wants to watch, or no more), bye
//   from the host: room (all of it), start { M } (the match), old (another version), full, bye { why }, reel, on, stop (src/net/play.js: what those see who watch)
//   to each other: ping, pong, away { on }, strikes, take (a set of games: src/ui/sets.js), via and sig (src/net/crew.js), and what a running match needs (netHear in src/net/play.js)
import { Math } from '../sim/exact.js';
import { FIGHTER_KEYS, STAGE_KEYS } from '../sim/tables.js';
import { ARM_POSES, ATTACK_ARMS } from '../data/arms.js';
import { attacks } from '../data/attacks.js';
import { SOURCE } from '../data/const.js';
import { FIGHTERS } from '../data/fighters.js';
import { FX_KINDS } from '../data/fx.js';
import { TRAILS } from '../data/glow.js';
import { HITBOXES } from '../data/hitboxes.js';
import { ITEM_KINDS } from '../data/item-kinds.js';
import { ITEM_FREQ, ITEM_TYPES } from '../data/items.js';
import { THROWS } from '../data/moves.js';
import { STUNS } from '../data/relays.js';
import { STAGES } from '../data/stages.js';
import { STICK } from '../data/thresholds.js';
import { presetRules, RULES } from '../sim/rules.js';
import { packPlan, readPlan } from '../sim/plan.js';
import { SPECIAL_DEFAULT, SPECIALS } from '../sim/specials.js';
import { settings } from '../sim/world.js';
import { newSeries, SERIES_BEST, seriesOver, seriesTurn } from '../modes/series.js';
import { SOLO_MODES } from '../modes/solo.js';
import { SFX } from '../audio/sound.js';
import { HATS } from '../render/hats.js';
import { newCrew } from './crew.js';
import { gameName } from './hall.js';
import { cleanMatch, cleanPick, onlineRules, wantDelay } from './lobby.js';
import { netHear, netLost, netMatch, netSeen, netStop, netTake } from './play.js';
import { LEGAL_STAGES, randomStages } from '../ui/screens.js';
import { aside, cinema, net, screen, series, seriesTo } from '../ui/now.js';
import { hatFor, openStages, trailFor } from '../ui/saves.js';
import { refreshCinema } from '../ui/cinema.js';
import { pickOne } from '../ui/cups.js';
import { seriesMe, seriesName, showSeries } from '../ui/sets.js';
import { openScreen, refreshScreen, ruleName } from '../ui/rooms.js';
import { netButtons } from '../ui/lounge.js';

export const ROOM = 4, WATCHERS = 6;   // (exact names) how many can play together at most; how many may watch one game
export let hall = null;   // (exact name) the hall while the online screens are in use (src/net/hall.js)
export function hallTo(v) { return (hall = v); }
// (exact name) state: '' (the hall), 'open' (the host, waiting for somebody), 'join' (on the way in), 'hand', 'invite', 'reply', 'room' (somebody else is here), 'watch'; me: my number; all: who is in the room, the host first: { no, id, name, tag, f, alt, hat, trail, ready, team, ping };
// places: how many may be; teams: 0 = none, 1 = teams, 2 = and hits count among mates; turn: how often the host has changed something that counts; fight: the numbers of those who are in a match now; seen: how many watch; theirs: the host's rules, for the others; mine: what I play; plan: how the stage `own` is built (M5-STG-01)
export const lobby = { state: '', host: false, code: '', friend: false, mail: '', note: '', call: '', invited: '', list: [], mine: null, me: 0, all: [], count: 0, places: 2, stage: 'random', plan: '', rules: 'competitive', theirs: null, best: 1, teams: 0, turn: 0, round: 0, fight: [], seen: 0, ping: 0, pingAt: 0, away: false, why: '' };
let mesh = null, codePrint = '';   // who reaches whom (src/net/crew.js); a checksum of this version of the game
export const feeds = new Map();   // (exact name) the host: every guest's line -> { no: his number (0 = he has not said hello yet, -1 = he only watches), on: he has got the beginning of the running match, see: he wants to see it }
export const REPLAY_KNOWN = { fighters: FIGHTER_KEYS, stages: Object.keys(STAGES), modes: Object.keys(SOLO_MODES), versus: STAGE_KEYS, items: Object.keys(ITEM_FREQ) };   // (exact name) what a replay may speak of
export const NET_KNOWN = { fighters: FIGHTER_KEYS, stages: STAGE_KEYS, items: Object.keys(ITEM_FREQ), hats: Object.keys(HATS), trails: Object.keys(TRAILS) };
export function netVersion() {   // (exact name) two games can only play the same match when they are the same game: a checksum of what the deploy says about its files (SOURCE) and of the tables it goes by
  if (codePrint) return codePrint; let h = 0x811c9dc5; const put = t => { for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } };
  put(SOURCE); put(JSON.stringify([FIGHTERS, Object.assign({}, STAGES, { own: undefined }), attacks, HITBOXES, SPECIALS, SPECIAL_DEFAULT, ITEM_TYPES, ITEM_KINDS, ARM_POSES, ATTACK_ARMS, THROWS, RULES, STICK, FX_KINDS], (k, v) => (typeof v === 'function' ? String(v) : v))); return codePrint = h.toString(36);
}
// ---- who is here
export const member = no => lobby.all.find(q => q.no === no) || null, myself = () => member(lobby.me), mates = () => lobby.all.filter(q => q.no !== lobby.me);   // (exact names)
export function nameOf(q) { return q ? (lobby.friend && q.tag) || q.name : 'The other one'; }   // (exact name) M3-UI-10: name tags are for friends, strangers have made-up names
export function farName() { const L = mates(); return L.length > 1 ? 'Everybody' : nameOf(L[0]); }   // (exact name) the other one, or all of them
export const inRoom = () => lobby.state === 'room' || lobby.state === 'open';   // (exact names) there is a room to go back to; a match is on and I am not in it
export const sitsOut = () => lobby.fight.length > 0 && !lobby.fight.includes(lobby.me);
export const mayWatch = () => (lobby.friend ? settings.seenCode !== false : settings.seenOpen === true);   // (exact name) a private game: whoever has the code, unless the host says no; an open one: only when he says yes
const watchers = () => [...feeds.values()].filter(f => f.no < 0).length;
export function watching() { return [...feeds.values()].filter(f => f.no && f.see && !lobby.fight.includes(f.no)); }   // (exact name) whom the host shows the running match
export function tellFeeds(o) { feeds.forEach(f => { if (f.no && !lobby.fight.includes(f.no)) f.X.say(o); }); }
export function tellHost(o) { if (hall && hall.line) hall.line.say(o); }   // (exact names) something that must arrive: at the host's, at everybody's
export function tellFar(o) { if (mesh) mates().forEach(q => mesh.tell(q.no, o)); }
export function netPick() { const S = aside || settings; return Object.assign({ f: S.p1, alt: S.alt1 || 0, hat: hatFor(S.p1), trail: trailFor(S.p1) }, lobby.friend && S.tag1 ? { tag: S.tag1 } : {}); }   // M3-UI-10: the name tag goes to somebody who has the code or the invitation, never to a stranger out of the list
export function netRules() { if (inRoom() && !lobby.host) return lobby.theirs || onlineRules({}, NET_KNOWN.items); const own = (settings.ruleSets || []).find(q => 'own ' + q.name === lobby.rules); return onlineRules(own ? own.set : presetRules(lobby.rules), NET_KNOWN.items, lobby.teams); }   // (exact name) the host's set
export function roomCard() { return { n: lobby.all.length, m: lobby.places, b: lobby.fight.length ? 1 : 0, w: mayWatch() && watchers() < WATCHERS ? 1 : 0 }; }   // (exact name) what the list shows beside the fighter and the rules: how many are here, how many may be, a match is on, one may watch
export function roomFor(n) { return n < lobby.places - 1 + (mayWatch() ? WATCHERS : 0); }   // (exact name) may one more come in? n = how many guests have a line
function newParty() { if (mesh) mesh.close(); mesh = newCrew({ stuns: net.stuns || STUNS, later: (f, ms) => setTimeout(f, ms), word: netWord, fast: (from, B) => netTake(net.M && net.M.who ? net.M.who.indexOf(from) : -1, B), turn: () => { if (net.live && !lobby.host) alone(); if (screen === 'lobby') refreshScreen(); } }); }
const everyone = () => [...new Set([...lobby.all.map(q => q.no), ...(net.live ? net.M.who : [])])];   // the numbers of all who are here or in the running match: the lines to them stay
function alone() { if (hall && hall.line) return; net.M.who.forEach((no, s) => { if (net.live && no !== lobby.me && !mesh.way(no)) netLost(s, no ? 'is gone' : 'has left'); }); }   // (exact name) the host is gone in the middle of a match, and with him the way to everybody without a line of his own
export function openParty(code) {   // (exact name) the host opens his room: he is the first one in it. code: '' = for everybody
  const n = code ? settings.roomCode : settings.roomOpen; newParty(); feeds.clear(); seriesTo(null); Object.assign(lobby, { state: 'open', host: true, code, friend: !!code, note: '', call: '', me: 0, count: 0, places: n >= 2 && n <= ROOM ? n : code ? ROOM : 2, best: 1, teams: 0, turn: 0, fight: [], seen: 0, ping: 0, theirs: null, away: false, why: '' });
  lobby.mine = netPick(); lobby.all = [Object.assign({}, lobby.mine, { no: 0, id: hall.id, name: gameName(hall.id), ready: false, team: 0, ping: 0 })];
}
export function closeParty() { if (mesh) mesh.close(); mesh = null; feeds.clear(); Object.assign(lobby, { state: '', host: false, all: [], fight: [], seen: 0, best: 1, teams: 0 }); }   // (exact name)
// ---- the host's side
const farewell = (X, o) => { X.say(o); setTimeout(() => X.close('left'), 1200); };   // the word has to get there before the line is closed
export function netGuest(X, o) {   // (exact name) from src/net/hall.js: somebody is here (null), says something, or is gone (false)
  if (o === null) { if (!mesh) newParty(); feeds.set(X, { X, no: 0, on: false, see: true }); return; } const f = feeds.get(X); if (!f) return; if (o === false) { feeds.delete(X); if (f.no > 0) leaves(f.no, 'has left'); else if (f.no < 0) tellRoom(); return; }
  if (o.t === 'hi') { if (!f.no) comesIn(f, o); } else if (f.no > 0) mesh.heard(f.no, o); else if (f.no < 0 && o.t === 'bye') X.close('left');
}
export function netQuick(X, B) { const f = feeds.get(X); if (f && f.no > 0) mesh.came(f.no, B); }   // (exact name) his presses
function comesIn(f, o) {   // (exact name) he says who he is and what he plays: a place for him, or a seat to watch from
  if (o.v !== netVersion()) { feeds.delete(f.X); farewell(f.X, { t: 'old' }); return; } const id = String(o.id).slice(0, 12), twice = lobby.all.find(q => q.no > 0 && q.id === id); if (twice) feeds.forEach((g, X) => { if (g.no === twice.no) X.close('left'); });   // the same one again: his old line is dead, only nobody has noticed
  if (lobby.all.length < lobby.places) {
    const T = [0, 1].map(k => lobby.all.filter(q => q.team === k).length); f.no = ++lobby.count; lobby.all.push(Object.assign(cleanPick(o.p, NET_KNOWN), { no: f.no, id, name: gameName(id), ready: false, team: T[0] > T[1] ? 1 : 0, ping: 0 })); mesh.put(f.no, f.X); mesh.sit(0, everyone());
    if (lobby.all.length > 2 && lobby.best > 1) { lobby.best = 1; seriesTo(null); } lobby.note = lobby.call = ''; const first = lobby.state !== 'room'; lobby.state = 'room'; SFX.star(); if (first && screen === 'lobby') openScreen('lobby'); if (net.live) net.said = [nameOf(member(f.no)) + ' is here', performance.now() + 2500];
  } else if (mayWatch() && watchers() < WATCHERS) f.no = -1; else { feeds.delete(f.X); farewell(f.X, { t: 'full' }); return; } tellRoom(); netButtons();
}
function leaves(no, why) {   // (exact name) he is gone from the room, and from the match
  const q = member(no); if (!q) return; const s = net.M && lobby.fight.includes(no) ? net.M.who.indexOf(no) : -1; lobby.all = lobby.all.filter(p => p !== q); lobby.fight = lobby.fight.filter(k => k !== no); mesh.drop(no); if (lobby.all.length < 2) { lobby.state = hall && hall.mine ? 'open' : 'hand'; lobby.best = 1; lobby.teams = 0; myself().ready = false; seriesTo(null); }
  lobby.note = nameOf(q) + ' ' + why + '.'; if (s >= 0) netLost(s, why); tellRoom(); netStart(); if (screen === 'series') openScreen('lobby'); else if (screen === 'lobby') refreshScreen(); else netButtons();
}
export function sendAway(no) { feeds.forEach((f, X) => { if (f.no !== no) return; feeds.delete(X); farewell(X, { t: 'bye', why: 'host' }); leaves(no, 'has left'); }); }   // (exact name) the host gives the place to somebody else
let card = '';
export function tellRoom() {   // (exact name) the host: this is how things stand
  if (!lobby.host || !lobby.state) return; lobby.seen = watchers(); const o = { t: 'room', L: lobby.all.map(({ ping, name, tag, ...q }) => (lobby.friend && tag ? { ...q, tag } : q)), s: lobby.stage, u: lobby.stage === 'own' ? planToSend() : undefined, r: netRules(), b: lobby.best, m: lobby.places, q: lobby.teams, n: lobby.turn, z: lobby.fight, w: lobby.seen, c: lobby.code };
  feeds.forEach((f, X) => { if (f.no) X.say(Object.assign({ you: f.no }, o)); }); const c = JSON.stringify(roomCard()); if (hall && c !== card) { card = c; hall.tell(); } if (screen === 'lobby') refreshScreen();
}
function planToSend() { const p = readPlan(lobby.plan); return !p ? '' : lobby.friend ? lobby.plan : packPlan(Object.assign(p, { name: 'Own stage' })); }   // (exact name) among strangers nobody can write a word to somebody else, not even as the name of a stage
export function roomChanged() { if (!lobby.host) return; lobby.turn++; lobby.all.forEach(q => { q.ready = false; }); tellRoom(); }   // (exact name) another stage, other rules, other teams: everybody has to say yes again
export function netStart() {   // (exact name) all are ready: the host writes the match down and sends it to those who play
  const L = lobby.all, R = netRules(); if (!lobby.host || net.live || lobby.fight.length || L.length < 2 || !L.every(q => q.ready) || !teamsFit()) return;
  if (lobby.best > 1 && !(series && series.how === 'net' && series.S.stage)) { const first = series && series.how === 'net' && seriesOver(series.S) < 0 ? -1 : Math.floor(Math.random() * 2); tellFar({ t: 'strikes', first }); netStrikes(first); return; }   // M4-NET-08
  const S = lobby.stage === 'random' ? randomStages(settings, openStages(), ruleName(R) === 'Competitive') : [lobby.stage], o = { slots: L.map(({ f, alt, hat, trail, team }) => ({ f, alt, hat, trail, team })), who: L.map(q => q.no), rules: R, stage: lobby.best > 1 ? series.S.stage : pickOne(S), plan: planToSend(), seed: Math.floor(Math.random() * 4294967296), round: ++lobby.round & 255 }, M = cleanMatch(o, NET_KNOWN);
  tellFar({ t: 'start', M: o }); netBegin(M);
}
export const teamsFit = () => !lobby.teams || new Set(lobby.all.map(q => q.team)).size > 1;   // (exact name) teams need two sides
// ---- the others' side
export function netLine() { newParty(); mesh.put(0, hall.line); Object.assign(lobby, { all: [], me: 0, fight: [], turn: 0, best: 1, teams: 0, away: false, why: '' }); lobby.mine = netPick(); seriesTo(null); tellHost({ t: 'hi', v: netVersion(), id: hall.id, p: lobby.mine }); }   // (exact name) from src/net/hall.js: there is a line to the host
export function netSaid(o) { if (mesh) mesh.heard(0, o); }   // (exact names) the host says something, presses something
export function netFast(B) { if (mesh) mesh.came(0, B); }
function takeRoom(o) {   // (exact name) how things stand, from the host
  const int = (v, lo, hi, d) => (Number.isInteger(v) && v >= lo && v <= hi ? v : d), was = lobby.state, old = lobby.all, me = int(o.you, -1, 1e6, -1); if (me === 0) return; lobby.friend = lobby.friend || !!o.c;
  lobby.all = (Array.isArray(o.L) ? o.L : []).slice(0, ROOM).map(q => { const no = int(q && q.no, 0, 1e6, 1e6), id = String(q && q.id).slice(0, 12), p = old.find(x => x.no === no); return Object.assign(cleanPick(q, NET_KNOWN), { no, id, name: gameName(id), ready: q.ready === true, team: int(q.team, 0, 1, 0), ping: p ? p.ping : 0 }); });
  lobby.me = me; if (me > 0 && !myself()) return; if (me > 0) Object.assign(myself(), lobby.mine); const b = SERIES_BEST.includes(o.b) ? o.b : 1; if (b !== lobby.best || lobby.all.length !== 2) seriesTo(null); lobby.best = b;
  Object.assign(lobby, { host: false, stage: STAGE_KEYS.includes(o.s) || (o.s === 'own' && readPlan(o.u)) ? o.s : 'random', plan: o.s === 'own' ? o.u : '', teams: int(o.q, 0, 2, 0), places: int(o.m, 2, ROOM, 2), turn: int(o.n, 0, 1e9, 0), seen: int(o.w, 0, WATCHERS, 0), fight: (Array.isArray(o.z) ? o.z : []).filter(k => lobby.all.some(q => q.no === k)), state: me > 0 ? 'room' : 'watch' }); lobby.theirs = onlineRules(o.r, NET_KNOWN.items, lobby.teams); lobby.code = lobby.friend ? String(o.c || '').slice(0, 5) : '';
  mesh.sit(me, everyone()); if (was !== 'room' && was !== 'watch') { SFX.star(); openScreen('lobby'); return; } if (screen === 'series' && !lobby.all.every(q => q.ready)) openScreen('lobby'); else if (screen === 'lobby') refreshScreen(); else netButtons();
}
export function netOld() { closeLine(); lobby.note = 'The two of you have different versions of the game. Both reload the page, then it works.'; openScreen('online'); }
function closeLine() { lobby.state = ''; if (hall) hall.stop('left'); }
export function netGone(why) {   // (exact name) from src/net/hall.js: the line to the host has gone, and with it the room. A match goes on with those who have lines to each other
  if (why === 'left' || !lobby.state) return; const was = lobby.state, host = member(0), name = nameOf(host), note = lobby.why === 'host' ? 'The host has given your place to somebody else.' : name + ' has left.'; lobby.state = '';
  if (was === 'watch' || (cinema.on && cinema.rec.watch)) { if (cinema.on && cinema.rec.watch) { cinema.rec.live = null; cinema.said = 'They have left.'; refreshCinema(); } else { lobby.note = 'They have left.'; openScreen('online'); } return; }
  lobby.note = note; if (net.live) { alone(); return; } if (net.me >= 0) { netButtons(); return; } openScreen('online');
}
// ---- everybody's
const MATCH_WORDS = ['sum', 'odd', 'state', 'quit', 'lost', 'drop', 'had', 'gone', 'out'], HOST_WORDS = ['room', 'start', 'old', 'full', 'bye', 'reel', 'on', 'stop'];
export function netWord(from, o) {   // (exact name) number `from` says something
  if (MATCH_WORDS.includes(o.t)) { if (net.M && net.M.who) netHear(o, net.M.who.indexOf(from)); return; } const q = member(from);
  if (HOST_WORDS.includes(o.t)) {
    if (o.t === 'bye' && lobby.host) { feeds.forEach((f, X) => { if (f.no === from) X.close('left'); }); return; } if (from !== 0 || lobby.host) return;
    if (o.t === 'room') takeRoom(o); else if (o.t === 'old') netOld(); else if (o.t === 'full') { closeLine(); lobby.note = 'Somebody was faster: that game is taken.'; openScreen('online'); } else if (o.t === 'bye') { lobby.why = o.why === 'host' ? 'host' : ''; if (hall) hall.stop('gone'); }
    else if (o.t === 'start') { const M = cleanMatch(o.M, NET_KNOWN); if (M && !net.live && M.who.includes(lobby.me) && M.who.every(k => member(k)) && (lobby.best === 1 || (series && series.how === 'net' && series.S.stage === M.stage))) netBegin(M); } else if (o.t === 'reel' || o.t === 'on' || o.t === 'stop') netSeen(o); return;
  }
  if (o.t === 'ping') { mesh.tell(from, { t: 'pong', a: +o.a || 0 }); return; } if (o.t === 'pong') { const p = Math.max(0, performance.now() - (+o.a || 0)); if (q && p < 9999) { q.ping = q.ping ? q.ping + (p - q.ping) / 4 : p; lobby.ping = mates().reduce((a, m) => Math.max(a, m.ping), 0); } return; }
  if (o.t === 'away') { if (net.M && net.M.who) netHear({ t: 'away', on: o.on, r: net.M.round, m: net.mended }, net.M.who.indexOf(from)); return; } if (o.t === 'strikes' && from === 0) { if (myself() && myself().ready && lobby.best > 1) netStrikes(o.first === 0 || o.first === 1 ? o.first : -1); return; }
  if (o.t === 'take') { const t = series && series.how === 'net' ? seriesTurn(series.S) : null; if (t && t.seat !== seriesMe() && o.i === series.S.turn && o.g === series.S.games.length) seriesName(t.seat, String(o.k)); return; } if (!lobby.host || !q) return;
  if (o.t === 'pick') { Object.assign(q, { hat: null, trail: null }, cleanPick(o.p, NET_KNOWN)); tellRoom(); } else if (o.t === 'team') { q.team = o.k === 1 ? 1 : 0; q.ready = false; tellRoom(); } else if (o.t === 'over') { if (o.r === (lobby.round & 255)) leftFight(from); } else if (o.t === 'see') { feeds.forEach(f => { if (f.no === from) { f.see = o.on === true; f.on = false; } }); }
  else if (o.t === 'ready') { q.ready = o.on === true && o.n === lobby.turn; tellRoom(); if (!q.ready && screen === 'series') openScreen('lobby'); else { netButtons(); netStart(); } }
}
function leftFight(no) { if (!lobby.fight.includes(no)) return; lobby.fight = lobby.fight.filter(k => k !== no); tellRoom(); netButtons(); netStart(); }
export function fightOver() { const r = net.M ? net.M.round : -1; if (lobby.host) leftFight(0); else { lobby.fight = lobby.fight.filter(k => k !== lobby.me); tellHost({ t: 'over', r }); } }   // (exact name) my part in the match is over: at its end, or before
function netDelay() { return Number.isInteger(settings.netDelay) ? settings.netDelay : wantDelay(lobby.ping); }   // (exact name)
function netBegin(M) {   // (exact name) here it begins
  const set = lobby.best > 1 && M.slots.length === 2 ? series : null, who = M.who; feeds.forEach(f => { f.on = false; f.see = true; }); lobby.fight = who.slice(); lobby.all.forEach(q => { q.ready = false; }); lobby.away = false; lobby.note = '';
  netMatch(Object.assign({ me: who.indexOf(lobby.me), delay: netDelay(), countdown: 180, names: who.map(no => nameOf(member(no))), tell: (s, o) => { if (mesh) mesh.tell(who[s], o); } }, M), (s, B) => { const go = () => { if (mesh) mesh.send(who[s], B); }, q = net.lag; if (!q) go(); else if (Math.random() * 100 >= q[2]) setTimeout(go, q[0] + (Math.random() * 2 - 1) * q[1]); }); seriesTo(set); if (lobby.host) tellRoom();   // net.lag (M4-NET-11): [ms, jitter in ms, % lost], from ?lag=100,20,2 in the address: a slow line on purpose, to try things out
}
export function setReady(on) { const q = myself(); if (!q || !mesh) return; q.ready = on; if (lobby.host) { tellRoom(); netStart(); } else tellHost({ t: 'ready', on, n: lobby.turn }); if (screen === 'lobby') refreshScreen(); else netButtons(); }   // (exact names)
export function netReady() { const q = myself(); if (q && lobby.state === 'room') setReady(!q.ready); }   // READY, or Rematch after a match
export function setPick(keep) {   // (exact name) another fighter or outfit; whoever was ready is not any more (keep: between the games of a set he still is)
  lobby.mine = netPick(); const q = myself(); if (!q) return; Object.assign(q, { hat: null, trail: null, tag: undefined }, lobby.mine); if (lobby.host) { q.ready = q.ready && !!keep; tellRoom(); } else { tellHost({ t: 'pick', p: lobby.mine }); if (q.ready && !keep) setReady(false); }
}
export function setTeam(k) { const q = myself(); if (!q) return; q.team = k; q.ready = false; if (lobby.host) tellRoom(); else tellHost({ t: 'team', k }); }   // (exact name) M5-NET-03
function netStrikes(first) {   // (exact name) both are ready and play a set: the stage comes first. first = who begins a new set (0 = the host), -1 = go on with the one there is
  if (first < 0 && !(series && series.how === 'net')) { setReady(false); return; } showSeries(first < 0 ? series : { how: 'net', S: newSeries({ best: lobby.best, first, stages: LEGAL_STAGES }) });
}
export function pingAll(now) { if (now - lobby.pingAt < 1000) return; lobby.pingAt = now; tellFar({ t: 'ping', a: Math.round(now) }); }   // (exact name) once per picture while the lobby is open
export function leaveWatch() {   // (exact name) out of the match one was watching: whoever has a place in the room goes back there
  if (lobby.state === 'room') { tellHost({ t: 'see', on: false }); netStop(''); return; } const L = lobby.state; closeLine(); if (L) closeParty(); netStop('');
}
