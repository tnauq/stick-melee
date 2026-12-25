// A set of games: best of 3 or 5, stages struck by turns.
import { Math } from '../sim/exact.js';
import { FIGHTER_KEYS } from '../sim/tables.js';
import { FIGHTERS } from '../data/fighters.js';
import { SLOT_COLORS } from '../sim/lineup.js';
import { matchState, settings } from '../sim/world.js';
import { newSeries, SERIES_BEST, SERIES_NAMES, seriesOver, seriesTake, seriesTurn } from '../modes/series.js';
import { say } from '../audio/sound.js';
import { slotInfo } from './screens.js';
import { SERIES_STAGES, seriesAfter, seriesScore, seriesWords } from './series.js';
import { $, bindTap, cycle, many, show } from './page.js';
import { cup, net, series, seriesTo } from './now.js';
import { isOpen, openKeys, openStages } from './saves.js';
import { openMenu, startMatch } from './flow.js';
import { farName, lobby, netPick, netSet, netStart, tellFar } from './lounge.js';
import { tagWears } from './names.js';
import { pickOne, playCup } from './cups.js';
import { backFrom, openScreen, refreshScreen } from './rooms.js';
import { fighterPic } from './pictures.js';

// Two of them, best of 3 or 5, and the stages struck in turns: src/modes/series.js has the rules, src/ui/series.js the screen. The same for two on this device, for a match of the tournament and for two online.
function seriesSeats() {   // (exact name) what the two are called
  if (series.how === 'net') { const far = farName().split(' ').pop(); return lobby.host ? ['You', far] : [far, 'You']; }
  return series.how === 'cup' ? cup.matches[series.id].p.map(e => cup.who[e].name) : [1, 2].map(n => (slotInfo(settings, n).ctl === 'cpu' ? 'CPU ' + n : settings['tag' + n] || 'P' + n));
}
export function seriesMe() { return series.how === 'net' ? (lobby.host ? 0 : 1) : -1; }   // (exact name) the seat of this device, -1 = both
function seriesIsCpu(seat) { return series.how === 'cup' ? cup.who[cup.matches[series.id].p[seat]].cpu : series.how === 'local' && slotInfo(settings, seat + 1).ctl === 'cpu'; }   // (exact name)
export function seriesFits() { const S = settings; return S.best > 1 && !S.p3 && !S.p4 && !S.teams; }   // (exact name) a set is for exactly two
export function openSeries() { showSeries({ how: 'local', S: newSeries({ best: settings.best, first: Math.floor(Math.random() * 2), stages: openStages() }) }); }   // (exact name)
export function showSeries(Q) { if (matchState !== 'menu') openMenu(); seriesTo(Q); Q.t = 0; openScreen('series'); }   // (exact name)
export function seriesName(seat, k) {   // (exact name) seat names a stage, or a fighter -> true when he may
  const S = series.S, i = S.turn; if (!seriesTake(S, seat, k)) return false; series.t = 0; if (series.how === 'net' && seat === seriesMe()) tellFar({ t: 'take', g: S.games.length, i, k }); refreshScreen(); return true;
}
function seriesTap(k) {   // (exact name) somebody at this device presses a stage, a fighter or "Keep"
  const q = series && seriesTurn(series.S); if (!q || seriesIsCpu(q.seat) || (series.how === 'net' && q.seat !== seriesMe()) || (q.what === 'fighter') === SERIES_STAGES.includes(k)) return;
  if (q.what === 'fighter' && k !== 'keep') { if (!isOpen(k)) return; const n = series.how === 'net' ? 1 : q.seat + 1; settings['p' + n] = k; delete settings['alt' + n]; delete settings['rnd' + n]; tagWears(n); say(FIGHTERS[k].name); if (series.how === 'net') { lobby.mine = netPick(); tellFar({ t: 'pick', p: lobby.mine }); } }
  seriesName(q.seat, k);
}
export function stepSeries() {   // (exact name) once per update while the screen is open: a CPU takes its time, and at the end everybody sees for a moment what came out
  if (!series) return; const q = seriesTurn(series.S); series.t++; if (q) { if (series.t > 45 && seriesIsCpu(q.seat)) seriesName(q.seat, q.what === 'fighter' ? 'keep' : pickOne(q.list)); return; } if (series.t !== 70) return;
  const Q = series; if (Q.how === 'net') netStart(); else if (Q.how === 'cup') playCup(Q.id); else seriesPlay();
}
export function seriesPlay() { const Q = series; startMatch({ stage: Q.S.stage }); seriesTo(Q); }   // (exact name) the next game of the set, or the same one again
export function seriesEnd() {   // (exact name) a game of the set is over: the score, and what the button under the results does
  const w = seriesOver(series.S), [head, line] = seriesAfter(series.S, seriesSeats()); if (head) $('over-title').textContent = head; $('over-sub').textContent = line; if (net.me >= 0) return; $('o-rematch').textContent = w < 0 ? 'Next game' : 'New set'; show('o-stage', false);
}
export function refreshSeries() {   // (exact name)
  if (!series) return; const S = series.S, N = seriesSeats(), q = seriesTurn(S), me = seriesMe(), [a, b] = seriesWords(S, N, me), T = (id, t) => { const e = $(id); if (e && e.textContent !== t) e.textContent = t; }, mark = (id, c, on) => { const e = $(id); if (e && e.classList) e.classList.toggle(c, !!on); }, here = !!q && !seriesIsCpu(q.seat) && (me < 0 || q.seat === me), who = here && q.what === 'fighter';
  T('sr-title', SERIES_NAMES[S.best]); T('sr-score', seriesScore(S, N)); T('sr-say', a); T('sr-more', b); { const e = $('sr-say'); if (e && e.style) e.style.color = q ? SLOT_COLORS[q.seat] : '#ffd23f'; } show('sr-grid', !who); show('sr-who', who); mark('series', 'wait', !!q && !here);
  SERIES_STAGES.forEach(k => { const off = S.gone.includes(k); show('sr-' + k, (S.games.length ? S.all : S.start).includes(k)); mark('sr-' + k, 'out', off || (q && q.list.length ? !q.list.includes(k) : k !== S.stage)); mark('sr-' + k, 'cur', k === S.stage); T('sr-w-' + k, off ? (S.games.length ? 'banned' : 'struck') : k === S.stage ? 'Here!' : ''); });
  if (!who) return; const n = me < 0 ? q.seat + 1 : 1, now = settings['p' + n]; FIGHTER_KEYS.forEach(k => { show('sr-f-' + k, isOpen(k)); fighterPic('sr-j-' + k, k, 0, q.seat, true); mark('sr-f-' + k, 'cur', k === now); }); many('sr-fgrid', openKeys().length); T('sr-keep', 'Keep ' + FIGHTERS[now].name);
}
export function wireSeries() {
  bindTap('sr-back', () => openScreen(backFrom())); SERIES_STAGES.forEach(k => bindTap('sr-' + k, () => seriesTap(k))); FIGHTER_KEYS.forEach(k => bindTap('sr-f-' + k, () => seriesTap(k))); bindTap('sr-keep', () => seriesTap('keep'));
  bindTap('s-best', () => { const b = cycle(SERIES_BEST, settings.best || 1); if (b > 1) settings.best = b; else delete settings.best; refreshScreen(); });
  bindTap('b-best', () => { if (lobby.state !== 'room' || !lobby.host) return; lobby.best = cycle(SERIES_BEST, lobby.best); seriesTo(null); lobby.ready[0] = false; tellFar({ t: 'ready', on: false }); netSet(); refreshScreen(); });
}
