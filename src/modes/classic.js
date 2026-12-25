import { event } from './events.js';
import { TARGETS_MODE } from './targets.js';
import { SOLO_MODES } from './solo.js';
import { BOSS, newBoss, stepBoss } from './boss.js';
// Classic (ROADMAP M3-MODE-01): eleven stages in a row on one set of stocks, at the end the computer that moved every opponent (src/modes/boss.js). A tour = one try, plain data that is saved between the stages:
//   { f, alt, diff (1-5), at (the stage it has reached, from 0), stocks, score, used (continues), time (updates), list: [{ kind, stage, foes, mates }], done (stages cleared), best (its biggest bonus) }
// Every stage is a solo mode of its own (interface: src/modes/solo.js) that `classicMatch` builds from the tour. Nothing here draws or rolls Math.random by itself.
export const TOUR_KINDS = ['one', 'one', 'team', 'targets', 'one', 'giant', 'one', 'many', 'one', 'metal', 'boss'];
export const TOUR_LEVELS = [   // lv = the CPUs' level in the first stages, x = what the points are worth
  { name: 'Very easy', lv: 1, stocks: 5, x: 1 }, { name: 'Easy', lv: 3, stocks: 4, x: 1.25 }, { name: 'Normal', lv: 5, stocks: 3, x: 1.5 }, { name: 'Hard', lv: 7, stocks: 3, x: 2 }, { name: 'Very hard', lv: 9, stocks: 2, x: 2.5 }];
const TOUR_KIND = {
  one: { name: 'One on one', words: 'Knock them out' }, team: { name: 'Two against two', words: 'You have company, and so do they' }, targets: { name: 'Bonus: Target Test', words: 'Break what you can in 90 seconds, nothing to lose' }, giant: { name: 'A giant', words: 'Twice the size, twice the reach' },
  many: { name: 'Ten outlines', words: 'They are light, and there are ten of them' }, metal: { name: 'All metal', words: 'It hardly flies: hit harder' }, boss: { name: BOSS.name, words: 'Every opponent you ever beat was him' } };
const TOUR_TARGETS_TIME = 90 * 60;
export function tourKind(q) { return TOUR_KIND[q.kind]; }
export function tourLevel(T, q = T.list[T.at]) { return Math.min(9, TOUR_LEVELS[T.diff - 1].lv + Math.floor(T.list.indexOf(q) / 5)); }   // the CPUs get a little better on the way
const tourTime = f => { const s = Math.max(0, f) / 60; return Math.floor(s / 60) + ':' + (s % 60).toFixed(2).padStart(5, '0'); };
export const tourMix = (L, rnd) => { const A = L.slice(); for (let i = A.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [A[i], A[j]] = [A[j], A[i]]; } return A; };
export function newTour({ f, alt, diff, keys, stages, rnd }) {   // keys = the fighters there are, stages = the versus stages; nobody and nowhere twice as long as there is something new
  const deck = (L, no) => { let A = []; return () => { if (!A.length) A = tourMix(L.filter(k => k !== no || L.length === 1), rnd); return A.pop(); }; }, foe = deck(keys, f), place = deck(stages);
  const list = TOUR_KINDS.map(kind => (kind === 'one' || kind === 'giant' || kind === 'metal' ? { kind, stage: place(), foes: [foe()] } : kind === 'team' ? { kind, stage: place(), foes: tourMix(keys.filter(k => k !== f), rnd).slice(0, 2), mates: [keys[Math.floor(rnd() * keys.length)]] } : { kind }));
  return { f, alt: alt || 0, diff, at: 0, stocks: TOUR_LEVELS[diff - 1].stocks, score: 0, used: 0, time: 0, list, over: null };
}
export function cleanTour(raw, fighters, stages) {   // what a save file or a replay says, checked; null = no use
  if (!raw || typeof raw !== 'object' || !fighters.includes(raw.f) || !Array.isArray(raw.list) || raw.list.length !== TOUR_KINDS.length) return null; const int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b, some = L => (Array.isArray(L) ? L.filter(k => fighters.includes(k)).slice(0, 2) : []);
  if (!int(raw.diff, 1, 5) || !int(raw.at, 0, TOUR_KINDS.length - 1) || !int(raw.stocks, 1, 99)) return null;
  const list = raw.list.map((q, i) => { const kind = TOUR_KINDS[i], out = { kind }; if (!q || q.kind !== kind) return null; if (/^(one|team|giant|metal)$/.test(kind)) { out.stage = q.stage; out.foes = some(q.foes); if (!stages.includes(q.stage) || out.foes.length !== (kind === 'team' ? 2 : 1)) return null; } if (kind === 'team') { out.mates = some(q.mates).slice(0, 1); if (!out.mates.length) return null; } return out; });
  if (list.includes(null)) return null; const num = v => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0);
  return { f: raw.f, alt: int(raw.alt, 0, 5) ? raw.alt : 0, diff: raw.diff, at: raw.at, stocks: raw.stocks, score: num(raw.score), used: num(raw.used), time: num(raw.time), list, over: raw.over === 'lost' ? 'lost' : null };
}

// ---- the match of a stage ----
export const bossMode = diff => ({
  name: BOSS.name, words: TOUR_KIND.boss.words, plates: 1, music: 'mainframe', stage: () => 'mainframe', leaks: BOSS.leaks[diff - 1], entrance: true, more: 'low', show: tourTime, bubble: true,
  slots: (f, alt) => [{ f, alt, cpu: false, team: 0 }, ...[1, 2].map(() => ({ f: 'stick', lv: 1, team: 1, wire: true }))],
  start(S, G) { S.boss = newBoss(diff, G.platforms[0]); S.snapAt = 0; G.players.slice(1).forEach(p => G.leave(p)); },
  act(S, G) { const was = S.boss.broke; if (stepBoss(S.boss, G)) S.won = true; if (S.boss.broke && !was) S.snapAt = G.matchFrames; },
  step(S, G) { if (S.won) S.done = { score: G.matchFrames }; },
  ko(S, G, p) { G.leave(p); },
  view(S, G) { const m = G.platforms[0], c = m.x + m.w / 2, me = G.players[0]; return { x: c + Math.max(-150, Math.min(150, (me.x - c) * 0.3)), y: m.y - 205, h: 640, w: 980, k: 0.08 }; },
  bar(S) { return { name: BOSS.name, k: S.boss.hp / S.boss.max, on: true }; },
  rows: (S, G) => [['Time', tourTime(G.matchFrames)]], hud: (S, G) => [tourTime(G.matchFrames), ''],
});
export function classicMatch(T) {   // the stage the tour has reached, as a solo mode; the person's stocks are the tour's
  const q = T.list[T.at], K = TOUR_KIND[q.kind], lv = tourLevel(T), foes = (q.foes || []).map(f => ({ f, lv, metal: q.kind === 'metal', giant: q.kind === 'giant' })), mates = (q.mates || []).map(f => ({ f, lv: Math.min(9, lv + 1) }));
  const M = q.kind === 'targets' ? TARGETS_MODE : q.kind === 'many' ? SOLO_MODES.mm10 : q.kind === 'boss' ? bossMode(T.diff) : event(K.name, K.words, { foes, mates, stage: q.stage, free: true, foeStocks: T.diff >= 3 && T.at >= 4 ? 2 : 1 });
  return Object.assign({}, M, {
    name: K.name, words: K.words, tour: true, event: q.kind !== 'targets', music: q.kind === 'many' || q.kind === 'targets' || q.kind === 'boss' ? M.music : null,
    start(S, G) { M.start.call(M, S, G); G.players[0].stocks = T.stocks; },
    step(S, G) {
      const me = G.players[0]; if (me.stocks <= 0 && q.kind !== 'targets') { S.done = { score: null, lost: true }; return; }
      M.step.call(M, S, G); if (q.kind === 'targets') { if (!S.done && G.matchFrames >= TOUR_TARGETS_TIME) S.done = { score: 0 }; if (S.done) S.done = { score: G.matchFrames }; }
    },
    ko(S, G, p) { if (p.id > 0) return M.ko.call(M, S, G, p); if (q.kind === 'targets') { S.lost = true; G.leave(p); return; } p.stocks--; if (p.stocks > 0) G.back(p); else G.leave(p); },
    hud(S, G) { if (q.kind !== 'targets') return M.hud.call(M, S, G); return [tourTime(TOUR_TARGETS_TIME - G.matchFrames), S.left + (S.left === 1 ? ' target left' : ' targets left')]; },
  });
}
SOLO_MODES.classic = { name: 'Classic', words: 'Eleven stages, one set of stocks, and a boss', plates: 1, more: 'high', show: v => v.toLocaleString('en-US') + ' points', rows: () => [], tour: true };

// ---- the points ----
// w = { kind, won, s (seconds), given, taken, falls (stocks lost), sds, peak, combo, comboDmg, shield (updates), moves: { type: times }, broken (targets), mate (your company is still there), snap (seconds until the boss overheated) }
const TOUR_AIR = ['nair', 'fair', 'bair', 'uair', 'dair'], TOUR_SPECIAL = ['nspecial', 'sspecial', 'uspecial', 'dspecial'], tourFight = w => w.won && w.kind !== 'targets', tourUsed = w => Object.keys(w.moves), tourOnly = (w, L) => tourFight(w) && tourUsed(w).length > 0 && tourUsed(w).every(k => L.includes(k));
export const TOUR_BONUS = [   // [name, points, when]
  ['Untouched', 4000, w => tourFight(w) && w.taken < 0.5], ['Barely a scratch', 1500, w => tourFight(w) && w.taken >= 0.5 && w.taken < 20], ['Lightning', 2500, w => tourFight(w) && w.kind !== 'boss' && w.s < 20], ['Quick work', 1000, w => tourFight(w) && w.kind !== 'boss' && w.s >= 20 && w.s < 40],
  ['On the brink', 800, w => tourFight(w) && w.peak >= 100 && w.peak < 150 && !w.falls], ['Iron will', 2000, w => tourFight(w) && w.peak >= 150 && !w.falls], ['Combo artist', 1000, w => tourFight(w) && w.combo >= 5], ['All in one breath', 1500, w => tourFight(w) && w.comboDmg >= 50], ['No shield', 500, w => tourFight(w) && w.shield === 0],
  ['Up in the air', 1500, w => tourOnly(w, TOUR_AIR)], ['Nothing but specials', 1500, w => tourOnly(w, TOUR_SPECIAL)], ['One-trick pony', 2000, w => tourFight(w) && tourUsed(w).length === 1], ['Full repertoire', 1200, w => tourFight(w) && tourUsed(w).length >= 9], ['Bodyguard', 1000, w => w.won && w.kind === 'team' && w.mate],
  ['Giant killer', 1000, w => w.won && w.kind === 'giant' && !w.falls], ['Can opener', 1000, w => w.won && w.kind === 'metal' && w.s < 45], ['Full house', 3000, w => w.kind === 'targets' && w.broken === 10], ['Sharpshooter', 2000, w => w.kind === 'targets' && w.broken === 10 && w.s < 35],
  ['Crowd control', 1500, w => w.won && w.kind === 'many' && !w.falls], ['Force quit', 5000, w => w.won && w.kind === 'boss' && !w.falls], ['Overheated', 2000, w => w.won && w.kind === 'boss' && w.snap > 0 && w.snap < 40], ['Own goal', -800, w => w.sds > 0 && w.kind !== 'targets'],
];
export function tourPoints(T, w) {   // what the stage was worth: { rows: [[label, points]], sum }; the difficulty multiplies the lot
  const rows = [], put = (l, v) => { v = Math.round(v); if (v) rows.push([l, v]); }; if (w.won && w.kind !== 'targets') { put('Stage cleared', w.kind === 'boss' ? 10000 : 1000 + 200 * T.at); put('Time', Math.max(0, (w.kind === 'boss' ? 180 : 90) - w.s) * 20); }
  if (w.kind === 'targets') put('Targets', w.broken * 250); else put('Damage', Math.max(0, w.given * 6 - w.taken * 3)); for (const [l, v, f] of TOUR_BONUS) if (f(w)) put(l, v);
  const x = TOUR_LEVELS[T.diff - 1].x, sum = Math.max(0, Math.round(rows.reduce((a, r) => a + r[1], 0) * x)); return { rows, x, sum };
}
export function tourStep(T, w) {   // the stage is over: the tour moves on (or waits for a continue); returns what tourPoints says, and at the very end what is left over counts too
  const P = tourPoints(T, w); T.score += P.sum; T.time += Math.round(w.s * 60); if (!w.won) { T.over = 'lost'; return P; }
  if (w.kind !== 'targets') T.stocks = Math.max(1, w.stocks);
  if (T.at === T.list.length - 1) { T.over = 'won'; const more = [['Stocks left', T.stocks * 1500], ...(T.used ? [] : [['No continue', 5000]])].map(([l, v]) => [l, Math.round(v * P.x)]); P.end = more; more.forEach(([, v]) => { T.score += v; }); } else T.at++;
  return P;
}
export function tourAgain(T) { T.over = null; T.used++; T.score = Math.floor(T.score / 2); T.stocks = TOUR_LEVELS[T.diff - 1].stocks; }   // a continue: the same stage, fresh stocks, half the points
// The records per fighter: { score, diff (the hardest one cleared, 0 = none), pure (the hardest one cleared without a continue), time (the fastest clear, in updates) }.
export function cleanTours(raw, fighters) {
  const out = {}, num = (v, top = 1e12) => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.min(top, Math.floor(v)) : 0); for (const f of fighters) { const q = raw && typeof raw === 'object' ? raw[f] : null; if (q && typeof q === 'object') out[f] = { score: num(q.score), diff: num(q.diff, 5), pure: num(q.pure, 5), time: num(q.time) }; }
  return out;
}
export function tourRecord(R, T) {   // writes a finished tour into the records R; true = a new best score
  const q = R[T.f] || (R[T.f] = { score: 0, diff: 0, pure: 0, time: 0 }), best = T.score > q.score; q.score = Math.max(q.score, T.score);
  if (T.over === 'won') { q.diff = Math.max(q.diff, T.diff); if (!T.used) q.pure = Math.max(q.pure, T.diff); if (!q.time || T.time < q.time) q.time = T.time; } return best;
}
