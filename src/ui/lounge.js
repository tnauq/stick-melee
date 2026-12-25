// Online before and after the match: the hall with the open games, the room, codes, links. Who is in the room and what they have agreed on: src/net/party.js.
import { Math } from '../sim/exact.js';
import { FIGHTER_KEYS } from '../sim/tables.js';
import { FIGHTERS } from '../data/fighters.js';
import { RELAYS, STUNS } from '../data/relays.js';
import { STAGES } from '../data/stages.js';
import { SLOT_COLORS, TEAMS } from '../sim/lineup.js';
import { newPlan, readPlan } from '../sim/plan.js';
import { presetOf, RULE_PRESETS } from '../sim/rules.js';
import { matchState, settings } from '../sim/world.js';
import { SERIES_NAMES, seriesOver } from '../modes/series.js';
import { say } from '../audio/sound.js';
import { cleanCode, CODE_LETTERS, CODE_SIZE, gameName, newCode, newHall, regionOf, REGIONS } from '../net/hall.js';
import { pingWords, rulesLong, rulesShort } from '../net/lobby.js';
import { closeParty, farName, feeds, hall, hallTo, lobby, mates, mayWatch, member, myself, nameOf, NET_KNOWN, netFast, netGone, netGuest, netLine, netQuick, netReady, netRules, netSaid, netVersion, openParty, pingAll, ROOM, roomCard, roomChanged, roomFor, sendAway, setPick, setTeam, sitsOut, teamsFit, tellFar, tellHost, tellRoom } from '../net/party.js';
import { letterOf, LETTERS, wordHtml } from './letters.js';
import { NET_ROWS, ROOM_SIDES } from './online.js';
import { qrCode } from './qr.js';
import { $, bindTap, cycle, many, show, TAP } from './page.js';
import { kbNav, net, screen, series, seriesTo } from './now.js';
import { isOpen, openKeys } from './saves.js';
import { openScreen, refreshScreen, ruleWords, shown } from './rooms.js';
import { planPic } from './builder.js';
import { fighterPic, picTo, stageLook, stagePic } from './pictures.js';

export const word = { text: '', size: CODE_SIZE, set: CODE_LETTERS, title: '', note: '', back: 'online', done: null };   // (exact name) what is being typed on the letters screen, and what happens to it
const HERE = regionOf(new Date().getTimezoneOffset());
let askAway = -1;   // whose place the host has asked for once
export function openHall() {   // (exact name) the list of open games. The first time the player is told what a direct connection means, and nothing connects before he has said yes
  openScreen('online'); lobby.state = ''; if (!settings.netOk) return;   // (whoever still had a line to somebody leaves him properly first)
  if (!hall) hallTo(newHall({ relays: net.relays || RELAYS, stuns: net.stuns || STUNS, open: url => new WebSocket(url, 'mqtt'), facts: () => Object.assign({ v: netVersion(), f: (myself() || { f: settings.p1 }).f, r: rulesShort(netRules(), NET_KNOWN.items) }, roomCard()), region: HERE, now: () => performance.now(), later: (f, ms) => { const t = setTimeout(f, ms); return () => clearTimeout(t); }, change: () => { if (screen === 'online' || screen === 'lobby') refreshScreen(); },
    room: roomFor, guest: netGuest, quick: netQuick, line: netLine, sure: netSaid, fast: netFast, shut: netGone, fail: netFailed }));
  hall.look(); refreshScreen(); if (lobby.invited) { const c = lobby.invited; lobby.invited = ''; enterCode(c); }
}
export function leaveLobby(to) {   // (exact name) back to the list, or out of the online screens altogether
  const L = lobby.state; if (L) { if (lobby.host) { feeds.forEach((f, X) => X.say({ t: 'bye' })); hall.unhost(); } else tellHost({ t: 'bye' }); } closeParty(); if (L) hall.stop('left'); if (to !== 'online') { const H = hall; hallTo(null); H.close(); }
}
const NET_WHY = { silent: 'No answer. The game may be closed by now, or the code is wrong.', full: 'Somebody was faster: that game is taken.', damaged: 'That text is damaged. Copy all of it, from the first letter to the last.', 'no way': 'Your two networks let no direct connection through. It often works when one of you changes from mobile data to Wi-Fi, or the other way round.' };
function netFailed(why) { if (why === 'left' || !lobby.state) return; if (lobby.host && lobby.state !== 'invite') return; lobby.state = ''; lobby.note = NET_WHY[why] || 'The connection did not work out.'; openScreen('online'); }   // (exact name) there was never a line
export function netButtons() {   // (exact name) the buttons under the results of an online match
  if (net.me < 0 || net.live) return; const b = $('o-rematch'), here = lobby.state === 'room', L = mates(), me = myself(), not = L.filter(q => !q.ready), on = L.length - not.length, who = L.length === 1 ? nameOf(L[0]) : '';
  b.textContent = !here ? (lobby.note || 'Everybody has left.').replace(/\.$/, '') : me && me.ready ? 'Waiting for ' + (not.length === 1 ? nameOf(not[0]) : not.length + ' more') + ' ...' : on && who ? who + (series ? ' is ready!' : ' wants a rematch!') : series ? (seriesOver(series.S) < 0 ? 'Next game' : 'New set') : on ? 'Rematch, ' + on + ' of ' + L.length + ' are ready' : 'Rematch';
  b.classList.toggle('mute', !here); $('o-save').textContent = 'Save replay'; $('o-chars').textContent = here ? 'Characters' : lobby.state === 'open' ? 'Back to the room' : 'Open games'; show('o-chars', true); show('o-stage', false); show('o-modes', false); show('o-dare', false); $('o-news').textContent = '';
}
export function netStage(k, plan = '') { lobby.stage = k; lobby.plan = plan; if (k === 'own' && presetOf(netRules()) === 'competitive') lobby.rules = 'casual'; roomChanged(); openScreen('lobby'); }   // (exact name) the host has picked one on the stage screen
export function netSleep(off) { if (!hall) return; lobby.away = off; if (lobby.state === 'room') tellFar({ t: 'away', on: off }); if (!off) hall.wake(); }   // (exact name) this page goes into the background, or comes back
export function sendText(text, url) { const n = typeof navigator !== 'undefined' ? navigator : {}; if (n.share) n.share(Object.assign({ title: 'Stick Melee', text }, url ? { url } : {})).catch(() => {}); else copyText(url || text); }   // (exact names)
export function copyText(text) { const n = typeof navigator !== 'undefined' ? navigator : {}, done = () => { lobby.call = 'Copied.'; refreshScreen(); }; if (n.clipboard && n.clipboard.writeText) n.clipboard.writeText(text).then(done, () => { if (typeof prompt === 'function') prompt('Copy this', text); }); else if (typeof prompt === 'function') prompt('Copy this', text); }
function netLink() { return location.href.split(/[?#]/)[0] + '#play=' + lobby.code; }   // (exact name) opens the game and goes straight into the private one
function openGame(code) { openParty(code); hall.host(code).catch(() => netFailed('damaged')); openScreen('lobby'); }   // (exact name) '' = for everybody
function comeTo(code) { closeParty(); Object.assign(lobby, { friend: !!code, state: 'join', code, note: '', call: '' }); }   // on the way into somebody else's game
function enterCode(code) { comeTo(code); hall.enter(code).catch(() => netFailed('damaged')); openScreen('lobby'); }   // (exact name)
function nextPlaces() {   // (exact name) for how many the room is
  if (!lobby.host) return; const n = lobby.places = cycle([2, 3, 4].filter(k => k >= lobby.all.length), lobby.places); if (lobby.friend) settings.roomCode = n; else settings.roomOpen = n;
  if ((n === 2 && lobby.teams) || (n > 2 && lobby.best > 1)) { lobby.teams = 0; lobby.best = 1; seriesTo(null); roomChanged(); } else tellRoom(); refreshScreen();
}
function byHand(f) { const t = typeof prompt === 'function' ? prompt(f.ask, '') : ''; if (t && t.trim()) f.done(t); }
const HAND = { ask: 'Paste the invitation here (it begins with SM1)', done: t => { hall.reply(t).then(m => { lobby.mail = m; lobby.state = 'reply'; refreshScreen(); }, () => { lobby.call = NET_WHY.damaged; refreshScreen(); }); } }, HAND_BACK = { ask: 'Paste the answer here (it begins with SM2)', done: t => { hall.accept(t).then(() => { lobby.call = 'Connecting ...'; refreshScreen(); }, () => { lobby.call = NET_WHY.damaged; refreshScreen(); }); } };
export function refreshOnline() {   // (exact name)
  const ok = !!settings.netOk && !!hall, T = (id, t) => { const e = $(id); if (e && e.textContent !== t) e.textContent = t; }; show('l-ask', !ok); show('l-hall', ok); T('l-numbers', 'Numbers: ' + (settings.netStats ? 'On' : 'Off')); show('l-numbers', ok); T('l-net', !ok ? '' : hall.up ? 'Connected' : hall.down ? 'No list' : 'Connecting ...'); $('l-net').classList.toggle('off', ok && !hall.up); T('l-note', lobby.note); if (!ok) return;
  const v = netVersion(), near = g => (g.z === HERE ? 0 : 1), most = g => (Number.isInteger(g.m) && g.m > 2 && g.m <= ROOM ? g.m : 2), here = g => (Number.isInteger(g.n) && g.n > 0 ? Math.min(g.n, most(g)) : 1), full = g => here(g) >= most(g), L = lobby.list = hall.games().filter(g => FIGHTER_KEYS.includes(g.f)).sort((a, b) => (a.v !== v) - (b.v !== v) || full(a) - full(b) || near(a) - near(b) || (a.id < b.id ? -1 : 1)).slice(0, NET_ROWS);
  show('l-none', !L.length); T('l-none', hall.up ? 'Nobody has a game open right now. Open one: whoever comes to look will see it.' : hall.down ? 'The free lists on the internet cannot be reached right now. By hand it still works.' : 'Asking around ...');
  for (let i = 0; i < NET_ROWS; i++) {
    const g = L[i], id = 'l-' + i; show(id, !!g); if (!g) continue; const Q = rulesLong(g.r, NET_KNOWN.items), shut = g.v !== v ? 'Another version' : full(g) && !g.w ? (g.b ? 'Playing' : 'Full') : ''; fighterPic('l-i' + i, g.f, 0, 1, true); T('l-n' + i, gameName(g.id)); T('l-w' + i, Q.name + ', ' + ruleWords(Q.rules) + (Q.rules.items !== 'off' ? ', items' : '') + (Q.rules.hazards ? ', hazards' : ''));
    T('l-z' + i, shut || (full(g) ? 'Watch' : (most(g) > 2 ? here(g) + ' of ' + most(g) + ', ' : '') + (near(g) ? REGIONS[g.z] || 'Far away' : most(g) > 2 ? 'near you' : 'Near you'))); $(id).classList.toggle('mute', !!shut);
  }
}
function linkPicture(link) {   // (exact name) the link as a QR code for a phone in the same room (M4-NET-10)
  const M = link && qrCode(link); show('b-scan', !!M); if (!M) return; const c = $('b-qr'), n = M.length + 8, u = 6; if (c && c.getContext && shown['b-qr'] !== link) c.width = c.height = n * u; const x = picTo('b-qr', link); if (!x) return;
  x.fillStyle = '#ffffff'; x.fillRect(0, 0, n * u, n * u); x.fillStyle = '#0b0e22'; M.forEach((R, y) => R.forEach((q, i) => { if (q) x.fillRect((i + 4) * u, (y + 4) * u, u, u); }));
}
const TEAM = ['Red', 'Blue'].map((n, k) => ({ name: n, color: TEAMS[k].color }));
function roomView() {   // (exact name) what stands on the cards, from left to right: me, who is on my side, the others, the free places (null)
  const me = myself(), L = lobby.all.slice().sort((a, b) => (b === me) - (a === me) || (lobby.teams ? (b.team === (me || {}).team) - (a.team === (me || {}).team) : 0) || a.no - b.no); while (L.length < lobby.places) L.push(null); return L;
}
function roomHint() {   // (exact name) the line over the stage
  if (lobby.note) return lobby.note; if (sitsOut()) return lobby.fight.length > 1 ? 'They are playing. You are in the next one.' : 'Their match is ending.'; if (lobby.teams && !teamsFit()) return 'All of you are on one side: somebody has to change.'; return lobby.host ? 'You pick stage and rules' : nameOf(member(0)) + ' picks stage and rules';
}
export function refreshLobby() {   // (exact name)
  const S = lobby.state, room = S === 'room', T = (id, t) => { const e = $(id); if (e && e.textContent !== t) e.textContent = t; }, mark = (id, c, on) => { const e = $(id); if (e && e.classList) e.classList.toggle(c, !!on); }, L = lobby.all, two = lobby.places === 2;
  show('b-wait', !room); show('b-room', room); T('b-ping', [room && lobby.ping && L.length > 1 ? Math.round(lobby.ping) + ' ms, ' + pingWords(lobby.ping) : '', (room || S === 'open') && lobby.seen ? lobby.seen + ' watching' : ''].filter(Boolean).join(', '));
  if (!room) {
    const words = { open: lobby.code ? 'Your friends choose Online, then "Enter a code". Or send the link: it leads straight here.' : 'You are in the list now. As soon as somebody joins, you pick your fighters.', join: lobby.code ? 'Knocking until your friend\'s game answers. It has to be open on the screen there.' : 'One moment.', hand: 'You pass two short texts back and forth, in any messenger. It works without the list.', invite: 'Send this to your friend. What comes back from there you paste here.', reply: 'Send this back. The rest happens by itself.', watch: 'You are watching: all places are taken. Their match comes on by itself as soon as they fight.' }[S] || '';
    T('b-head', 'Online'); T('b-title', { open: lobby.code ? 'Your code' : gameName(hall ? hall.id : '') + ' is open', join: 'Connecting', hand: 'By hand', invite: 'Your invitation', reply: 'Your answer', watch: L.map(nameOf).join(L.length > 2 ? ', ' : ' and ') }[S] || ''); show('b-seen', S === 'open'); T('b-seen', 'Others may watch: ' + (mayWatch() ? 'Yes' : 'No')); show('b-size', S === 'open'); T('b-size', two ? 'For two players' : 'For up to ' + lobby.places);
    T('b-text', [lobby.note, words, lobby.call].filter(Boolean).join(' ')); $('b-code').innerHTML = lobby.code && (S === 'open' || S === 'join') ? wordHtml(lobby.code, CODE_SIZE) : ''; linkPicture(S === 'open' && lobby.code ? netLink() : ''); T('b-mail', S === 'invite' || S === 'reply' ? lobby.mail : '');
    show('b-share', (S === 'open' && !!lobby.code) || S === 'hand' || S === 'invite' || S === 'reply'); T('b-share', S === 'hand' ? 'I invite somebody' : 'Send'); show('b-copy', (S === 'open' && !!lobby.code) || S === 'invite' || S === 'reply'); show('b-paste', S === 'hand' || S === 'invite'); T('b-paste', S === 'hand' ? 'I have an invitation' : 'Paste the answer'); return;
  }
  const V = roomView(), at = ROOM_SIDES[lobby.places], R = netRules(), me = myself(), host = lobby.host; T('b-head', two ? 'You and ' + farName() : L.length === lobby.places ? 'Everybody is here' : L.length + ' of ' + lobby.places + ' are here'); { const e = $('b-vs'); if (e && e.setAttribute) e.setAttribute('data-n', lobby.places); }
  for (let i = 0; i < ROOM; i++) {
    const k = at.indexOf(i), q = V[k], on = k >= 0, n = q ? L.indexOf(q) : 0, col = !q ? '#4a5488' : lobby.teams ? TEAM[q.team].color : SLOT_COLORS[n]; show('b-side' + i, on); if (!on) continue; const e = $('b-side' + i); if (e && e.style) e.style.borderColor = col; mark('b-side' + i, 'free', !q); show('b-d' + i, !!q); if (q) fighterPic('b-d' + i, q.f, q.alt, n);
    T('b-n' + i, q ? FIGHTERS[q.f].name : 'Free'); T('b-s' + i, !q ? (lobby.code ? 'Code ' + lobby.code : 'Waiting') : q.ready ? 'Ready!' : q === me ? 'You' : nameOf(q)); mark('b-s' + i, 'on', q && q.ready); show('b-y' + i, !!q && lobby.teams > 0); if (q) { T('b-y' + i, TEAM[q.team].name + (q === me ? ' >' : '')); const t = $('b-y' + i); if (t && t.style && t.style.setProperty) t.style.setProperty('--c', TEAM[q.team].color); mark('b-y' + i, 'mute', q !== me); }
    show('b-x' + i, host && !!q && q !== me && lobby.fight.length === 0); if (q) T('b-x' + i, askAway === q.no ? 'Remove?' : 'x');
  }
  T('b-who', roomHint()); T('b-stage', lobby.best > 1 ? 'Stages in turns' : lobby.stage === 'random' ? 'Random stage' : lobby.stage === 'own' ? (readPlan(lobby.plan) || newPlan()).name : STAGES[lobby.stage].name); show('b-best', two); T('b-best', SERIES_NAMES[lobby.best] + (series ? ', ' + series.S.score.slice()[host ? 'slice' : 'reverse']().join(' : ') : '')); show('b-teams', !two); T('b-teams', ['No teams', 'Teams', 'Teams (FF)'][lobby.teams]); T('b-places', two ? '2 players' : 'Up to ' + lobby.places);
  T('b-rules', 'Rules: ' + rulesLong(rulesShort(R, NET_KNOWN.items), NET_KNOWN.items).name); T('b-words', ruleWords(R) + (R.items !== 'off' ? ', items' : '') + (R.hazards ? ', hazards' : '') + (lobby.teams === 2 ? ', mates get hit too' : '')); ['b-best', 'b-teams', 'b-places', 'b-rules', 'b-stage'].forEach(id => mark(id, 'mute', !host || (id === 'b-stage' && lobby.best > 1))); lobbyStage();
  const mine = lobby.mine || me; FIGHTER_KEYS.forEach(k => { show('b-f-' + k, isOpen(k)); fighterPic('b-i-' + k, k, k === mine.f ? mine.alt : 0, L.indexOf(me), true); mark('b-f-' + k, 'cur', k === mine.f); }); many('b-grid', openKeys().length); T('b-alt', 'Outfit ' + (mine.alt + 1)); show('b-delay', !sitsOut()); T('b-delay', 'Delay: ' + (Number.isInteger(settings.netDelay) ? settings.netDelay : 'Auto')); show('b-watch', sitsOut() && !host);
  const not = L.filter(q => q !== me && !q.ready); T('b-ready', me && me.ready ? 'Waiting for ' + (not.length === 1 ? nameOf(not[0]) : not.length ? not.length + ' more' : 'the others') + ' ...' : 'READY');
}
function lobbyStage() { const k = lobby.best > 1 ? 'random' : lobby.stage, c = $('b-pic'), key = 'g-i-' + (k === 'random' ? 'random' : k); if (k === 'random') fighterPic('b-pic', '?', 0, 1); else if (k === 'own') planPic('b-pic', lobby.plan); else if (c && c.getContext && shown[key] === stageLook()) { const d = picTo('b-pic', key + stageLook()); if (d) d.drawImage($(key), 0, 0); } else stagePic('g-i-', [k]); }   // the picture of the chosen stage, drawn once for the stage screen
export function lobbyFrame() { if (lobby.state !== 'room') return; pingAll(performance.now()); if (lobby.best === 1 && lobby.stage !== 'random' && lobby.stage !== 'own' && shown['b-pic'] !== 'g-i-' + lobby.stage + stageLook()) lobbyStage(); }   // (exact name) once per picture while the lobby is open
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
  bindTap('l-open', () => openGame('')); bindTap('l-friend', () => openGame(newCode())); bindTap('l-code', () => { lobby.note = ''; askWord({ title: 'Code', note: 'Five letters or numbers from your friend.', size: CODE_SIZE, set: CODE_LETTERS, back: 'online', done: t => { if (t.length === CODE_SIZE) enterCode(t); } }); }); bindTap('l-hand', () => { closeParty(); Object.assign(lobby, { friend: true, state: 'hand', code: '', mail: '', note: '', call: '' }); openScreen('lobby'); });
  for (let i = 0; i < NET_ROWS; i++) bindTap('l-' + i, () => { const g = lobby.list[i]; if (!g) return; if (g.v !== netVersion()) { lobby.note = 'That game runs in another version. Reload the page; if it still says so, the other one has to reload.'; refreshScreen(); return; } if ($('l-' + i).classList.contains('mute')) return; comeTo(''); hall.join(g); openScreen('lobby'); });
  bindTap('b-back', () => openScreen('online')); bindTap('b-share', () => { if (lobby.state === 'hand') { openParty(''); Object.assign(lobby, { friend: true, state: 'invite', mail: '', places: 2 }); hall.invite().then(t => { lobby.mail = t; refreshScreen(); }, () => netFailed('damaged')); return; } if (lobby.state === 'open') sendText('Play Stick Melee with me! Code ' + lobby.code, netLink()); else sendText(lobby.mail); });
  bindTap('b-copy', () => copyText(lobby.state === 'open' ? netLink() : lobby.mail)); bindTap('b-paste', () => byHand(lobby.state === 'hand' ? HAND : HAND_BACK)); bindTap('b-ready', netReady); bindTap('b-seen', () => { const v = !mayWatch(); if (lobby.friend) settings.seenCode = v; else settings.seenOpen = v; tellRoom(); refreshScreen(); }); bindTap('b-size', nextPlaces); bindTap('b-places', nextPlaces);
  FIGHTER_KEYS.forEach(k => bindTap('b-f-' + k, () => { if (!isOpen(k) || lobby.mine.f === k) return; settings.p1 = k; delete settings.alt1; say(FIGHTERS[k].name); setPick(); refreshScreen(); }));
  bindTap('b-alt', () => { settings.alt1 = (lobby.mine.alt + 1) % 6; if (!settings.alt1) delete settings.alt1; setPick(); refreshScreen(); }); bindTap('b-delay', () => { const v = settings.netDelay; if (!Number.isInteger(v)) settings.netDelay = 0; else if (v >= 6) delete settings.netDelay; else settings.netDelay = v + 1; refreshScreen(); });
  bindTap('b-stage', () => { if (lobby.host && lobby.best === 1) openScreen('stages'); }); bindTap('b-rules', () => { if (!lobby.host) return; lobby.rules = cycle([...Object.keys(RULE_PRESETS), ...(settings.ruleSets || []).map(q => 'own ' + q.name)], lobby.rules); roomChanged(); }); bindTap('b-teams', () => { if (!lobby.host) return; lobby.teams = (lobby.teams + 1) % 3; roomChanged(); }); bindTap('b-watch', () => tellHost({ t: 'see', on: true }));
  for (let i = 0; i < ROOM; i++) { const who = () => roomView()[ROOM_SIDES[lobby.places].indexOf(i)] || null; bindTap('b-y' + i, () => { const q = who(); if (q && q === myself()) { setTeam(q.team ? 0 : 1); refreshScreen(); } }); bindTap('b-x' + i, () => { const q = who(); if (!q || !lobby.host || q === myself()) return; if (askAway !== q.no) askAway = q.no; else { askAway = -1; sendAway(q.no); } refreshScreen(); }); }
  bindTap('a-back', () => openScreen(word.back)); Array.from(LETTERS).forEach((c, i) => bindTap('a-' + i, () => typeLetter(c))); bindTap('a-del', () => { word.text = word.text.slice(0, -1); refreshScreen(); }); bindTap('a-ok', () => word.done(word.text));
  bindTap('a-paste', () => { const n = typeof navigator !== 'undefined' ? navigator : {}, take = t => { word.text = Array.from(String(t || '').toUpperCase().replace(/^.*#PLAY=/, '')).filter(c => word.set.includes(c)).join('').slice(0, word.size); refreshScreen(); }; if (n.clipboard && n.clipboard.readText) n.clipboard.readText().then(take, () => {}); else if (typeof prompt === 'function') take(prompt('Paste it here', '')); });
}
