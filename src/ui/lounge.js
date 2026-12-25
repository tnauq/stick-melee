// Online before and after the match: the hall, the lobby, codes, links.
import { Math } from '../sim/exact.js';
import { FIGHTER_KEYS, STAGE_KEYS } from '../sim/tables.js';
import { ARM_POSES, ATTACK_ARMS } from '../data/arms.js';
import { attacks } from '../data/attacks.js';
import { FIGHTERS } from '../data/fighters.js';
import { FX_KINDS } from '../data/fx.js';
import { TRAILS } from '../data/glow.js';
import { HITBOXES } from '../data/hitboxes.js';
import { ITEM_KINDS } from '../data/item-kinds.js';
import { ITEM_FREQ, ITEM_TYPES } from '../data/items.js';
import { THROWS } from '../data/moves.js';
import { RELAYS, STUNS } from '../data/relays.js';
import { STAGES } from '../data/stages.js';
import { STICK } from '../data/thresholds.js';
import { SLOT_COLORS } from '../sim/lineup.js';
import { presetRules, RULE_PRESETS, RULES } from '../sim/rules.js';
import { SPECIAL_DEFAULT, SPECIALS } from '../sim/specials.js';
import { matchState, settings } from '../sim/world.js';
import { newSeries, SERIES_BEST, SERIES_NAMES, seriesOver, seriesTurn } from '../modes/series.js';
import { SOLO_MODES } from '../modes/solo.js';
import { say, SFX } from '../audio/sound.js';
import { HATS } from '../render/hats.js';
import { cleanCode, CODE_LETTERS, CODE_SIZE, gameName, newCode, newHall, regionOf, REGIONS } from '../net/hall.js';
import { cleanMatch, cleanPick, onlineRules, pingWords, rulesLong, rulesShort, wantDelay } from '../net/lobby.js';
import { mayWatch, NET_ODD, netGuest, netMatch, netOdd, netOld, netPart, netSeen, netStand, netStop, netSum, tellGuests, WATCHERS } from '../net/play.js';
import { letterOf, LETTERS, wordHtml } from './letters.js';
import { NET_ROWS } from './online.js';
import { qrCode } from './qr.js';
import { LEGAL_STAGES, randomStages } from './screens.js';
import { $, bindTap, cycle, many, show, TAP } from './page.js';
import { aside, cinema, kbNav, net, screen, series, seriesTo } from './now.js';
import { hatFor, isOpen, openKeys, openStages, trailFor } from './saves.js';
import { refreshCinema } from './cinema.js';
import { pickOne } from './cups.js';
import { seriesMe, seriesName, showSeries } from './sets.js';
import { openScreen, refreshScreen, ruleName, ruleWords, shown } from './rooms.js';
import { fighterPic, picTo, stageLook, stagePic } from './pictures.js';

// ---- the hall and the lobby: src/net/hall.js finds the other player, src/net/lobby.js checks what he sends, src/ui/online.js holds the screens
export let hall = null, codePrint = '';   // (exact names) the hall while the online screens are in use; a checksum of this version of the game
export const lobby = { state: '', host: false, code: '', mail: '', note: '', mine: null, far: null, ready: [false, false], stage: 'random', rules: 'competitive', theirs: null, round: 0, next: null, ping: 0, pingAt: 0, sums: {}, away: false, list: [], call: '', invited: '', best: 1, seen: 0, two: [] };   // (exact name) seen: how many watch; two: who plays, when this side only watches; state: '' (the hall), 'open' (waiting for somebody), 'join', 'hand', 'invite', 'reply', 'room' (both are here); ready: [me, the other]
export const word = { text: '', size: CODE_SIZE, set: CODE_LETTERS, title: '', note: '', back: 'online', done: null };   // (exact name) what is being typed on the letters screen, and what happens to it
export const REPLAY_KNOWN = { fighters: FIGHTER_KEYS, stages: Object.keys(STAGES), modes: Object.keys(SOLO_MODES), versus: STAGE_KEYS, items: Object.keys(ITEM_FREQ) };   // (exact name) what a replay may speak of
export const NET_KNOWN = { fighters: FIGHTER_KEYS, stages: STAGE_KEYS, items: Object.keys(ITEM_FREQ), hats: Object.keys(HATS), trails: Object.keys(TRAILS) }, HERE = regionOf(new Date().getTimezoneOffset());
export function netVersion() {   // (exact name) two games can only play the same match when they are the same game: a checksum of the page's own code and of the tables it goes by
  if (codePrint) return codePrint; let h = 0x811c9dc5; const put = t => { for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } }, e = document.querySelector ? document.querySelector('script[type=module]') : null;
  put(e ? e.textContent : ''); put(JSON.stringify([FIGHTERS, STAGES, attacks, HITBOXES, SPECIALS, SPECIAL_DEFAULT, ITEM_TYPES, ITEM_KINDS, ARM_POSES, ATTACK_ARMS, THROWS, RULES, STICK, FX_KINDS], (k, v) => (typeof v === 'function' ? String(v) : v))); return codePrint = h.toString(36);
}
export function farName() { return lobby.far ? (lobby.friend && lobby.far.tag) || lobby.far.name : 'The other one'; }   // (exact name)
export function tellFar(o) { if (hall && hall.line) hall.line.say(o); }   // (exact name) something that must arrive
export function netPick() { const S = aside || settings; return Object.assign({ f: S.p1, alt: S.alt1 || 0, hat: hatFor(S.p1), trail: trailFor(S.p1) }, lobby.friend && S.tag1 ? { tag: S.tag1 } : {}); }   // M3-UI-10: the name tag goes to somebody who has the code or the invitation, never to a stranger out of the list
export function netRules() { if (lobby.state === 'room' && !lobby.host) return lobby.theirs || onlineRules({}, NET_KNOWN.items); const own = (settings.ruleSets || []).find(q => 'own ' + q.name === lobby.rules); return onlineRules(own ? own.set : presetRules(lobby.rules), NET_KNOWN.items); }   // (exact name) the host's set
function netDelay() { return Number.isInteger(settings.netDelay) ? settings.netDelay : wantDelay(lobby.ping); }   // (exact name)
export function openHall() {   // (exact name) the list of open games. The first time the player is told what a direct connection means, and nothing connects before he has said yes
  openScreen('online'); lobby.state = ''; if (!settings.netOk) return; lobby.mine = netPick();   // (whoever still had a line to somebody leaves him properly first)
  if (!hall) hall = newHall({ relays: net.relays || RELAYS, stuns: net.stuns || STUNS, open: url => new WebSocket(url, 'mqtt'), facts: () => ({ v: netVersion(), f: lobby.mine.f, r: rulesShort(netRules(), NET_KNOWN.items) }), region: HERE, now: () => performance.now(), later: (f, ms) => { const t = setTimeout(f, ms); return () => clearTimeout(t); }, change: () => { if (screen === 'online' || screen === 'lobby') refreshScreen(); }, line: netLine, room: n => lobby.state === 'room' && lobby.host && mayWatch() && n < WATCHERS, guest: netGuest, sure: netWord, fast: B => { if (net.duel && net.duel.take(B)) net.heardAt = performance.now(); }, shut: netGone, fail: netFailed });
  hall.look(); refreshScreen(); if (lobby.invited) { const c = lobby.invited; lobby.invited = ''; enterCode(c); }
}
export function leaveLobby(to) {   // (exact name) back to the list, or out of the online screens altogether
  const L = lobby.state; lobby.state = ''; if (L) { hall.unhost(); tellGuests({ t: 'bye' }); if (hall.line) tellFar({ t: 'bye' }); hall.stop('left'); } if (to !== 'online') { const H = hall; hall = null; H.close(); }
}
const NET_WHY = { silent: 'No answer. The game may be closed by now, or the code is wrong.', full: 'Somebody was faster: that game is taken.', damaged: 'That text is damaged. Copy all of it, from the first letter to the last.', 'no way': 'Your two networks let no direct connection through. It often works when one of you changes from mobile data to Wi-Fi, or the other way round.' };
function netFailed(why) { if (why === 'left' || !lobby.state) return; lobby.state = ''; lobby.note = NET_WHY[why] || 'The connection did not work out.'; openScreen('online'); }   // (exact name) there was never a line
function netGone(why) {   // (exact name) there was one, and it has gone
  if (why === 'left') return; if (lobby.state === 'watch') { lobby.state = ''; if (cinema.on && cinema.rec.watch) { cinema.rec.live = null; cinema.said = 'The two have left.'; refreshCinema(); } else { lobby.note = 'The two have left.'; openScreen('online'); } return; } hall.unhost(); const note = farName() + ' has left.'; lobby.ready = [false, false]; lobby.next = null; if (net.live) { netStop(note); return; } lobby.note = note; if (net.me >= 0) { lobby.state = ''; netButtons(); return; } if (lobby.state) { lobby.state = ''; openScreen('online'); }
}
function netLine(host) {   // (exact name) the two devices are connected
  if (!host || !mayWatch()) hall.unhost(); net.guests = []; net.feed = null; Object.assign(lobby, { state: 'room', host, seen: 0, far: null, ready: [false, false], round: 0, next: null, ping: 0, pingAt: 0, sums: {}, away: false, note: '', theirs: null, best: host ? lobby.best : 1 }); seriesTo(null); lobby.mine = netPick(); tellFar({ t: 'hi', v: netVersion(), id: hall.id, p: lobby.mine }); netSet(); SFX.star(); openScreen('lobby');
}
export function netSet() { if (lobby.host) tellFar({ t: 'set', s: lobby.stage, r: netRules(), b: lobby.best }); }   // (exact name) the host says where and by which rules
function netWord(o) {   // (exact name) something the other side says
  if (lobby.state === 'watch' || (o.t === 'stand' && !lobby.host && !net.live)) { netSeen(o); return; }
  if (o.t === 'hi') { if (o.v !== netVersion()) { tellFar({ t: 'old' }); netOld(); return; } const id = String(o.id).slice(0, 12); lobby.far = Object.assign(cleanPick(o.p, NET_KNOWN), { id, name: gameName(id) }); tellGuests(netStand()); }
  else if (o.t === 'old') { netOld(); return; } else if (o.t === 'pick' && lobby.far) { Object.assign(lobby.far, cleanPick(o.p, NET_KNOWN)); } else if (o.t === 'seen' && !lobby.host) lobby.seen = Number.isInteger(o.n) ? Math.max(0, Math.min(WATCHERS, o.n)) : 0;
  else if (o.t === 'set' && !lobby.host) { lobby.stage = STAGE_KEYS.includes(o.s) ? o.s : 'random'; lobby.theirs = onlineRules(o.r, NET_KNOWN.items); lobby.ready = [false, false]; const b = SERIES_BEST.includes(o.b) ? o.b : 1; if (b !== lobby.best) seriesTo(null); lobby.best = b; }
  else if (o.t === 'ready') { lobby.ready[1] = o.on === true; if (!lobby.ready[1] && screen === 'series') { openScreen('lobby'); return; } netStart(); } else if (o.t === 'strikes' && !lobby.host) { if (lobby.ready[0] && lobby.best > 1) netStrikes(o.first === 0 || o.first === 1 ? o.first : -1); return; }
  else if (o.t === 'take') { const q = series && series.how === 'net' ? seriesTurn(series.S) : null; if (q && q.seat !== seriesMe() && o.i === series.S.turn && o.g === series.S.games.length) seriesName(q.seat, String(o.k)); return; } else if (o.t === 'ping') { tellFar({ t: 'pong', a: +o.a || 0 }); return; } else if (o.t === 'pong') { const p = Math.max(0, performance.now() - (+o.a || 0)); if (p < 9999) lobby.ping = lobby.ping ? lobby.ping + (p - lobby.ping) / 4 : p; }
  else if (o.t === 'start' && !lobby.host && !net.live) { const M = cleanMatch(o.M, NET_KNOWN); if (M && lobby.ready[0] && (lobby.best === 1 || (series && series.how === 'net' && series.S.stage === M.stage))) { tellFar({ t: 'go', round: M.round }); netBegin(M); } return; } else if (o.t === 'go' && lobby.next && o.round === lobby.next.round) { const M = lobby.next; lobby.next = null; netBegin(M); return; }
  else if (o.t === 'sum' && net.live && Number.isInteger(o.k) && Number.isInteger(o.h)) { if (o.n === net.mended && o.k > net.from) netSum(o.k, o.h, 1); return; } else if (o.t === 'odd' && net.live) { if (o.end === true) netStop(NET_ODD); else if (net.me === 0 && o.n === net.mended) netOdd(); return; } else if (o.t === 'state' && net.live) { netPart(o); return; } else if (o.t === 'away') { lobby.away = o.on === true; return; }
  else if (o.t === 'quit' && net.live) { netStop(farName() + ' gave up: no result.'); return; } else if (o.t === 'bye') { const H = hall; if (H) H.stop('gone'); return; }
  if (screen === 'lobby') refreshScreen(); else if (net.me >= 0 && !net.live) netButtons();
}
export function netReady() {   // (exact name) READY, or Rematch after a match
  if (!hall || !hall.line || !lobby.far) return; lobby.ready[0] = !lobby.ready[0]; tellFar({ t: 'ready', on: lobby.ready[0] }); netStart(); if (screen === 'lobby') refreshScreen(); else if (net.me >= 0 && !net.live) netButtons();
}
export function netStart() {   // (exact name) both are ready: the host writes the match down and sends it; it begins there when it arrives, here when the answer is back
  if (!lobby.host || !lobby.ready[0] || !lobby.ready[1] || lobby.next || net.live || !lobby.far) return; const L = lobby.stage === 'random' ? randomStages(settings, openStages(), ruleName(netRules()) === 'Competitive') : [lobby.stage], R = netRules();
  if (lobby.best > 1 && !(series && series.how === 'net' && series.S.stage)) { const first = series && series.how === 'net' && seriesOver(series.S) < 0 ? -1 : Math.floor(Math.random() * 2); tellFar({ t: 'strikes', first }); netStrikes(first); return; }   // M4-NET-08
  lobby.next = cleanMatch({ slots: [lobby.mine, lobby.far], rules: R, stage: lobby.best > 1 ? series.S.stage : pickOne(L), seed: Math.floor(Math.random() * 4294967296), round: ++lobby.round & 255 }, NET_KNOWN); tellFar({ t: 'start', M: { slots: [lobby.mine, lobby.far], rules: R, stage: lobby.next.stage, seed: lobby.next.seed, round: lobby.next.round } });
}
function netStrikes(first) {   // (exact name) both are ready and play a set: the stage comes first. first = who begins a new set (0 = the host), -1 = go on with the one there is
  if (first < 0 && !(series && series.how === 'net')) { lobby.ready[0] = false; tellFar({ t: 'ready', on: false }); return; } showSeries(first < 0 ? series : { how: 'net', S: newSeries({ best: lobby.best, first, stages: LEGAL_STAGES }) });
}
function netBegin(M) { net.feed = null; net.guests.forEach(g => { g.on = false; }); const set = lobby.best > 1 ? series : null; lobby.ready = [false, false]; lobby.sums = {}; lobby.away = false; lobby.note = ''; netMatch(Object.assign({ me: lobby.host ? 0 : 1, delay: netDelay(), countdown: 180 }, M), B => { const go = () => { if (hall && hall.line) hall.line.send(B); }, q = net.lag; if (!q) go(); else if (Math.random() * 100 >= q[2]) setTimeout(go, q[0] + (Math.random() * 2 - 1) * q[1]); }); seriesTo(set); }   // (exact name) net.lag (M4-NET-11): [ms, jitter in ms, % lost], from ?lag=100,20,2 in the address: a slow line on purpose, to try things out
export function netButtons() {   // (exact name) the buttons under the results of an online match
  const b = $('o-rematch'), here = !!hall && !!hall.line; b.textContent = !here ? farName() + ' has left' : lobby.ready[0] ? 'Waiting for ' + farName() + ' ...' : lobby.ready[1] ? farName() + (series ? ' is ready!' : ' wants a rematch!') : series ? (seriesOver(series.S) < 0 ? 'Next game' : 'New set') : 'Rematch'; b.classList.toggle('mute', !here); $('o-save').textContent = 'Save replay'; $('o-chars').textContent = here ? 'Characters' : 'Open games'; show('o-chars', true); show('o-stage', false); show('o-modes', false); show('o-dare', false); $('o-news').textContent = '';
}
export function netStage(k) { lobby.stage = k; lobby.ready[0] = false; tellFar({ t: 'ready', on: false }); netSet(); openScreen('lobby'); }   // (exact name) the host has picked one on the stage screen
export function netSleep(off) { if (!hall) return; if (lobby.state === 'room') tellFar({ t: 'away', on: off }); if (!off) hall.wake(); }   // (exact name) this page goes into the background, or comes back
function netChange(f) { return () => { f(); if (lobby.ready[0]) { lobby.ready[0] = false; tellFar({ t: 'ready', on: false }); } if (lobby.state === 'room') tellFar({ t: 'pick', p: lobby.mine }); refreshScreen(); }; }
function sendText(text, url) { const n = typeof navigator !== 'undefined' ? navigator : {}; if (n.share) n.share(Object.assign({ title: 'Stick Melee', text }, url ? { url } : {})).catch(() => {}); else copyText(url || text); }   // (exact names)
function copyText(text) { const n = typeof navigator !== 'undefined' ? navigator : {}, done = () => { lobby.call = 'Copied.'; refreshScreen(); }; if (n.clipboard && n.clipboard.writeText) n.clipboard.writeText(text).then(done, () => { if (typeof prompt === 'function') prompt('Copy this', text); }); else if (typeof prompt === 'function') prompt('Copy this', text); }
function netLink() { return location.href.split(/[?#]/)[0] + '#play=' + lobby.code; }   // (exact name) opens the game and goes straight into the private one
function openGame(code) { lobby.friend = !!code; lobby.state = 'open'; lobby.code = code; lobby.host = true; lobby.note = lobby.call = ''; hall.host(code).catch(() => netFailed('damaged')); openScreen('lobby'); }   // (exact name) '' = for everybody
function enterCode(code) { lobby.friend = true; lobby.state = 'join'; lobby.code = code; lobby.host = false; lobby.note = lobby.call = ''; hall.enter(code).catch(() => netFailed('damaged')); openScreen('lobby'); }   // (exact name)
function byHand(f) { const t = typeof prompt === 'function' ? prompt(f.ask, '') : ''; if (t && t.trim()) f.done(t); }
const HAND = { ask: 'Paste the invitation here (it begins with SM1)', done: t => { hall.reply(t).then(m => { lobby.mail = m; lobby.state = 'reply'; refreshScreen(); }, () => { lobby.call = NET_WHY.damaged; refreshScreen(); }); } }, HAND_BACK = { ask: 'Paste the answer here (it begins with SM2)', done: t => { hall.accept(t).then(() => { lobby.call = 'Connecting ...'; refreshScreen(); }, () => { lobby.call = NET_WHY.damaged; refreshScreen(); }); } };
export function refreshOnline() {   // (exact name)
  const ok = !!settings.netOk && !!hall, T = (id, t) => { const e = $(id); if (e && e.textContent !== t) e.textContent = t; }; show('l-ask', !ok); show('l-hall', ok); T('l-numbers', 'Numbers: ' + (settings.netStats ? 'On' : 'Off')); show('l-numbers', ok); T('l-net', !ok ? '' : hall.up ? 'Connected' : hall.down ? 'No list' : 'Connecting ...'); $('l-net').classList.toggle('off', ok && !hall.up); T('l-note', lobby.note); if (!ok) return;
  const v = netVersion(), near = g => (g.z === HERE ? 0 : 1), L = lobby.list = hall.games().filter(g => FIGHTER_KEYS.includes(g.f)).sort((a, b) => (a.v !== v) - (b.v !== v) || (a.b ? 1 : 0) - (b.b ? 1 : 0) || near(a) - near(b) || (a.id < b.id ? -1 : 1)).slice(0, NET_ROWS);
  show('l-none', !L.length); T('l-none', hall.up ? 'Nobody has a game open right now. Open one: whoever comes to look will see it.' : hall.down ? 'The free lists on the internet cannot be reached right now. By hand it still works.' : 'Asking around ...');
  for (let i = 0; i < NET_ROWS; i++) { const g = L[i], id = 'l-' + i; show(id, !!g); if (!g) continue; const Q = rulesLong(g.r, NET_KNOWN.items), shut = g.v !== v ? 'Another version' : g.b && !g.w ? 'Playing' : ''; fighterPic('l-i' + i, g.f, 0, 1, true); T('l-n' + i, gameName(g.id)); T('l-w' + i, Q.name + ', ' + ruleWords(Q.rules) + (Q.rules.items !== 'off' ? ', items' : '') + (Q.rules.hazards ? ', hazards' : '')); T('l-z' + i, shut || (g.b ? 'Watch' : near(g) ? REGIONS[g.z] || 'Far away' : 'Near you')); $(id).classList.toggle('mute', !!shut); }
}
function linkPicture(link) {   // (exact name) the link as a QR code for a phone in the same room (M4-NET-10)
  const M = link && qrCode(link); show('b-scan', !!M); if (!M) return; const c = $('b-qr'), n = M.length + 8, u = 6; if (c && c.getContext && shown['b-qr'] !== link) c.width = c.height = n * u; const x = picTo('b-qr', link); if (!x) return;
  x.fillStyle = '#ffffff'; x.fillRect(0, 0, n * u, n * u); x.fillStyle = '#0b0e22'; M.forEach((R, y) => R.forEach((q, i) => { if (q) x.fillRect((i + 4) * u, (y + 4) * u, u, u); }));
}
export function refreshLobby() {   // (exact name)
  const S = lobby.state, room = S === 'room', T = (id, t) => { const e = $(id); if (e && e.textContent !== t) e.textContent = t; }, mark = (id, c, on) => { const e = $(id); if (e && e.classList) e.classList.toggle(c, !!on); }; show('b-wait', !room); show('b-room', room); T('b-ping', [room && lobby.ping ? Math.round(lobby.ping) + ' ms, ' + pingWords(lobby.ping) : '', room && lobby.seen ? lobby.seen + ' watching' : ''].filter(Boolean).join(', '));
  if (!room) {
    const words = { open: lobby.code ? 'Your friend chooses Online, then "Enter a code". Or send the link: it leads straight here.' : 'You are in the list now. As soon as somebody joins, the two of you pick your fighters.', join: lobby.code ? 'Knocking until your friend\'s game answers. It has to be open on the screen there.' : 'One moment.', hand: 'You pass two short texts back and forth, in any messenger. It works without the list.', invite: 'Send this to your friend. What comes back from there you paste here.', reply: 'Send this back. The rest happens by itself.', watch: 'You are watching: this game has its two players. Their match comes on by itself as soon as they fight.' }[S] || '';
    T('b-head', 'Online'); T('b-title', { open: lobby.code ? 'Your code' : gameName(hall ? hall.id : '') + ' is open', join: 'Connecting', hand: 'By hand', invite: 'Your invitation', reply: 'Your answer', watch: lobby.two.map(q => q.name).join(' and ') }[S] || ''); show('b-seen', S === 'open'); T('b-seen', 'Others may watch: ' + (mayWatch() ? 'Yes' : 'No')); T('b-text', lobby.call ? words + ' ' + lobby.call : words); $('b-code').innerHTML = lobby.code && (S === 'open' || S === 'join') ? wordHtml(lobby.code, CODE_SIZE) : ''; linkPicture(S === 'open' && lobby.code ? netLink() : ''); T('b-mail', S === 'invite' || S === 'reply' ? lobby.mail : '');
    show('b-share', (S === 'open' && !!lobby.code) || S === 'hand' || S === 'invite' || S === 'reply'); T('b-share', S === 'hand' ? 'I invite somebody' : 'Send'); show('b-copy', (S === 'open' && !!lobby.code) || S === 'invite' || S === 'reply'); show('b-paste', S === 'hand' || S === 'invite'); T('b-paste', S === 'hand' ? 'I have an invitation' : 'Paste the answer'); return;
  }
  const P = [lobby.mine, lobby.far], R = netRules(), me = lobby.host ? 0 : 1, N = [lobby.host ? 0 : 1, lobby.host ? 1 : 0]; T('b-head', lobby.far ? 'You and ' + farName() : 'Connected');
  P.forEach((q, i) => { const e = $('b-side' + i); if (e && e.style) e.style.borderColor = SLOT_COLORS[N[i]]; fighterPic('b-d' + i, q ? q.f : '?', q ? q.alt : 0, N[i]); T('b-n' + i, q ? FIGHTERS[q.f].name : ''); T('b-s' + i, lobby.ready[i] ? 'Ready!' : i ? farName() : 'You'); mark('b-s' + i, 'on', lobby.ready[i]); });
  T('b-who', lobby.host ? 'You pick stage and rules' : farName() + ' picks stage and rules'); T('b-stage', lobby.best > 1 ? 'Stages in turns' : lobby.stage === 'random' ? 'Random stage' : STAGES[lobby.stage].name); T('b-best', SERIES_NAMES[lobby.best] + (series ? ', ' + series.S.score.slice()[lobby.host ? 'slice' : 'reverse']().join(' : ') : '')); mark('b-best', 'mute', !lobby.host); T('b-rules', 'Rules: ' + rulesLong(rulesShort(R, NET_KNOWN.items), NET_KNOWN.items).name); T('b-words', ruleWords(R) + (R.items !== 'off' ? ', items' : '') + (R.hazards ? ', hazards' : '')); mark('b-stage', 'mute', !lobby.host || lobby.best > 1); mark('b-rules', 'mute', !lobby.host); lobbyStage();
  FIGHTER_KEYS.forEach(k => { show('b-f-' + k, isOpen(k)); fighterPic('b-i-' + k, k, k === lobby.mine.f ? lobby.mine.alt : 0, me, true); mark('b-f-' + k, 'cur', k === lobby.mine.f); }); many('b-grid', openKeys().length); T('b-alt', 'Outfit ' + (lobby.mine.alt + 1)); T('b-delay', 'Delay: ' + (Number.isInteger(settings.netDelay) ? settings.netDelay : 'Auto')); T('b-ready', lobby.ready[0] ? 'Waiting for ' + farName() + ' ...' : 'READY'); mark('b-ready', 'mute', !lobby.far);
}
function lobbyStage() { const k = lobby.best > 1 ? 'random' : lobby.stage, c = $('b-pic'), key = 'g-i-' + (k === 'random' ? 'random' : k); if (k === 'random') fighterPic('b-pic', '?', 0, 1); else if (c && c.getContext && shown[key] === stageLook()) { const d = picTo('b-pic', key + stageLook()); if (d) d.drawImage($(key), 0, 0); } else stagePic('g-i-', [k]); }   // the picture of the chosen stage, drawn once for the stage screen
export function lobbyFrame() {   // (exact name) once per picture while the lobby is open
  const now = performance.now(); if (lobby.state !== 'room') return; if (now - lobby.pingAt > 1000) { lobby.pingAt = now; tellFar({ t: 'ping', a: Math.round(now) }); } if (lobby.best === 1 && lobby.stage !== 'random' && shown['b-pic'] !== 'g-i-' + lobby.stage + stageLook()) lobbyStage();
}
export function askWord(o) { Object.assign(word, { text: '', note: '' }, o); openScreen('letters'); }   // (exact name) o = { title, note, size, set, back, done(text) }
function typeLetter(c) { if (word.set.includes(c) && word.text.length < word.size) word.text += c; refreshScreen(); }
export function refreshLetters() { $('a-title').textContent = word.title; $('a-note').textContent = word.note; $('a-word').innerHTML = wordHtml(word.text, word.size); Array.from(LETTERS).forEach((c, i) => show('a-' + i, word.set.includes(c))); }
export function letterKey(code) { const c = letterOf(code); if (code === 'Backspace') { word.text = word.text.slice(0, -1); refreshScreen(); return true; } if (code === 'Enter' && !kbNav) { TAP['a-ok']({ preventDefault() {} }); return true; } if (!c || !word.set.includes(c)) return false; typeLetter(c); return true; }   // (exact name)
function netAddress() {   // (exact name) what the address of the page asks for: #play=CODE = a friend's game
  if (typeof location === 'undefined') return; const m = /^#play=([a-z0-9]{5})$/i.exec(location.hash || ''), q = /[?&]lag=(\d+),(\d+),(\d+)/.exec(location.search || ''); if (q) net.lag = q.slice(1).map(Number); if (!m || cleanCode(m[1]).length !== CODE_SIZE) return;
  lobby.invited = cleanCode(m[1]); if (typeof history !== 'undefined') history.replaceState(null, '', location.href.split('#')[0]); if (matchState === 'menu' && screen !== 'start') { if (hall) leaveLobby('online'); openHall(); }
}
export function wireOnline() {
  netAddress(); if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('hashchange', netAddress);
  bindTap('m-online', openHall); bindTap('l-back', () => openScreen(null)); bindTap('l-yes', () => { settings.netOk = true; openHall(); }); bindTap('l-numbers', () => { settings.netStats = !settings.netStats; refreshScreen(); });
  bindTap('l-open', () => openGame('')); bindTap('l-friend', () => openGame(newCode())); bindTap('l-code', () => { lobby.note = ''; askWord({ title: 'Code', note: 'Five letters or numbers from your friend.', size: CODE_SIZE, set: CODE_LETTERS, back: 'online', done: t => { if (t.length === CODE_SIZE) enterCode(t); } }); }); bindTap('l-hand', () => { lobby.friend = true; lobby.state = 'hand'; lobby.note = lobby.call = ''; openScreen('lobby'); });
  for (let i = 0; i < NET_ROWS; i++) bindTap('l-' + i, () => { const g = lobby.list[i]; if (!g) return; if (g.v !== netVersion()) { lobby.note = 'That game runs in another version. Reload the page; if it still says so, the other one has to reload.'; refreshScreen(); return; } if (g.b && !g.w) return; lobby.state = 'join'; lobby.code = ''; lobby.host = false; lobby.note = lobby.call = ''; hall.join(g); openScreen('lobby'); });
  bindTap('b-back', () => openScreen('online')); bindTap('b-share', () => { if (lobby.state === 'hand') { hall.invite().then(t => { lobby.mail = t; lobby.state = 'invite'; refreshScreen(); }, () => netFailed('damaged')); return; } if (lobby.state === 'open') sendText('Play Stick Melee with me! Code ' + lobby.code, netLink()); else sendText(lobby.mail); });
  bindTap('b-copy', () => copyText(lobby.state === 'open' ? netLink() : lobby.mail)); bindTap('b-paste', () => byHand(lobby.state === 'hand' ? HAND : HAND_BACK)); bindTap('b-ready', netReady); bindTap('b-seen', () => { const v = !mayWatch(); if (lobby.code) settings.seenCode = v; else settings.seenOpen = v; refreshScreen(); });
  FIGHTER_KEYS.forEach(k => bindTap('b-f-' + k, netChange(() => { if (!isOpen(k)) return; const same = lobby.mine.f === k; if (!same) { settings.p1 = k; delete settings.alt1; lobby.mine = netPick(); say(FIGHTERS[k].name); } })));
  bindTap('b-alt', netChange(() => { settings.alt1 = (lobby.mine.alt + 1) % 6; if (!settings.alt1) delete settings.alt1; lobby.mine = netPick(); })); bindTap('b-delay', () => { const v = settings.netDelay; if (!Number.isInteger(v)) settings.netDelay = 0; else if (v >= 6) delete settings.netDelay; else settings.netDelay = v + 1; refreshScreen(); });
  bindTap('b-stage', () => { if (lobby.host) openScreen('stages'); }); bindTap('b-rules', () => { if (!lobby.host) return; lobby.rules = cycle([...Object.keys(RULE_PRESETS), ...(settings.ruleSets || []).map(q => 'own ' + q.name)], lobby.rules); lobby.ready[0] = false; tellFar({ t: 'ready', on: false }); netSet(); refreshScreen(); });
  bindTap('a-back', () => openScreen(word.back)); Array.from(LETTERS).forEach((c, i) => bindTap('a-' + i, () => typeLetter(c))); bindTap('a-del', () => { word.text = word.text.slice(0, -1); refreshScreen(); }); bindTap('a-ok', () => word.done(word.text));
  bindTap('a-paste', () => { const n = typeof navigator !== 'undefined' ? navigator : {}, take = t => { word.text = Array.from(String(t || '').toUpperCase().replace(/^.*#PLAY=/, '')).filter(c => word.set.includes(c)).join('').slice(0, word.size); refreshScreen(); }; if (n.clipboard && n.clipboard.readText) n.clipboard.readText().then(take, () => {}); else if (typeof prompt === 'function') take(prompt('Paste it here', '')); });
}
