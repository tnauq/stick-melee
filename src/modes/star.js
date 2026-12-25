import { event } from './events.js';
import { SOLO_MODES, soloTime } from './solo.js';
import { tourMix } from './classic.js';
import { OVERRIDES } from '../sim/kit.js';
import { STAGES } from '../data/stages.js';
// All-Star (ROADMAP M5-MODE-03): everybody there is, one round after the other, on a single life. What hurts stays from round to round; between two rounds there is a camp: a fire, the hearts that are left for the
// whole way, and a gate behind which the next ones wait. A run = one try, plain data that is saved between the rounds and goes into a replay:
//   { f, alt, diff (1-5), at (the round that is next or going on, from 0), camp (true = by the fire in front of it), hp, hp2 (of a second body), hearts, beat (opponents beaten), time (updates of fighting), given, taken,
//     list: [{ stage, foes }], over: null | 'lost' | 'won' }
// Nothing here draws or rolls Math.random by itself. The mode is one of SOLO_MODES (interface: src/modes/solo.js); starMatch builds what comes next from the run.
export const STAR = { hearts: 3, heal: 100, needs: 10, lv: [1, 2, 3, 5, 7], warm: [30, 20, 15, 10, 5], last: ['echo', 'glitch', 'shroom'] };   // heal = what one heart takes away; lv = the CPUs' level in the first rounds, by difficulty; warm = what an evening by the fire takes away, by difficulty; needs = with how many fighters Classic has to be cleared first; last = who comes at the very end
OVERRIDES.star2 = { stats: { takes: 1.6 } }; OVERRIDES.star3 = { stats: { takes: 2.5 } };   // in pairs and in threes they fly further
// The camp is no versus stage. Its ground runs on behind the picture; two unseen walls keep you in it.
STAGES.camp = { name: 'The Camp', solo: true, main: { w: 1800 }, blast: [-420, 420, 300, -300], spawns: [70, 0, 0, 0], respawns: [70, 0, 0, 0], camera: { x: 360, y: 280, w: 980, h: 460 } };
export const CAMP = { left: -330, gate: 350, fire: -6, near: 66, hearts: [-268, -196, -124], up: 52, r: 20, go: 26 };   // from the middle of the ground; up = how high the hearts hang; go = updates between the gate and the next round; near = how close to the fire it is warm

export function starSizes(n) {   // how many come in every round: one at a time three times, then five pairs, then threes; one left over stands alone at the end, two make a sixth pair
  const out = [], put = (k, times) => { for (; times > 0 && n >= k; times--) { out.push(k); n -= k; } }; put(1, 3); put(2, n % 3 === 0 ? 6 : 5); put(3, 99); if (n) out.push(n); return out;
}
export function newStar({ f, alt, diff, keys, stages, rnd }) {   // keys = the fighters there are, stages = the versus stages; no stage twice before all have been seen
  const late = STAR.last.filter(k => keys.includes(k)), who = tourMix(keys.filter(k => !late.includes(k)), rnd).concat(late), places = [];
  const list = starSizes(who.length).map(n => { if (!places.length) places.push(...tourMix(stages, rnd)); return { stage: places.pop(), foes: who.splice(0, n) }; });
  return { f, alt: alt || 0, diff, at: 0, camp: false, hp: 0, hp2: 0, hearts: STAR.hearts, beat: 0, time: 0, given: 0, taken: 0, list, over: null };
}
export const starCount = T => T.list.reduce((n, q) => n + q.foes.length, 0);
export function starLevel(T, q = T.list[T.at]) { return Math.max(1, Math.min(9, STAR.lv[T.diff - 1] + Math.floor(T.list.indexOf(q) / 5) - (q.foes.length - 1))); }   // better on the way, a little worse the more of them there are
export function starNames(L) { return L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1]; }
export function cleanStar(raw, fighters, stages) {   // what a save file or a replay says, checked; null = no use
  if (!raw || typeof raw !== 'object' || !fighters.includes(raw.f) || !Array.isArray(raw.list) || !raw.list.length || raw.list.length > fighters.length) return null; const int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b, num = (v, top) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.min(top, v) : 0);
  if (!int(raw.diff, 1, 5) || !int(raw.at, 0, raw.list.length - 1) || !int(raw.hearts, 0, STAR.hearts)) return null;
  const list = raw.list.map(q => (q && stages.includes(q.stage) && Array.isArray(q.foes) && q.foes.length > 0 && q.foes.length < 4 && q.foes.every(k => fighters.includes(k)) ? { stage: q.stage, foes: q.foes.slice() } : null)); if (list.includes(null)) return null;
  return { f: raw.f, alt: int(raw.alt, 0, 5) ? raw.alt : 0, diff: raw.diff, at: raw.at, camp: raw.camp === true && raw.at > 0, hp: num(raw.hp, 999), hp2: num(raw.hp2, 999), hearts: raw.hearts, beat: Math.floor(num(raw.beat, 999)), time: Math.floor(num(raw.time, 1e9)), given: num(raw.given, 1e6), taken: num(raw.taken, 1e6), list, over: null };
}

// ---- what is played ----
function starRound(T) {   // a fight: everybody of the round at once, one stock each; yours is the only one you have, and it brings its damage along
  const q = T.list[T.at], lv = starLevel(T), n = q.foes.length, M = event('Round ' + (T.at + 1), 'Round ' + (T.at + 1) + ' of ' + T.list.length, { foes: q.foes.map(f => ({ f, lv })), stage: q.stage });
  return Object.assign({}, M, { star: true, event: false,
    start(S, G) { M.start.call(M, S, G); const me = G.players[0], two = G.partner(me); me.hp = T.hp; if (two) two.hp = T.hp2; if (n > 1) G.players.slice(1).forEach(p => G.add(p, { id: 'star', use: 'star' + n, until: 'stock' })); },
    hud(S, G) { return [soloTime(G.matchFrames), G.matchFrames < 240 ? starNames(G.players.slice(1).map(p => p.s.name)) : M.words]; },
  });
}
function starCamp(T) {   // by the fire: the hearts hang on the left, the gate is on the right, nobody hurries you
  return { name: 'The Camp', words: '', star: true, camp: true, plates: 1, music: 'camp', more: 'high', show: v => v + ' beaten', stage: () => 'camp', slots: (f, alt) => [{ f, alt, cpu: false, team: 0 }], bubble: true,
    start(S, G) {
      const m = G.platforms[0], c = m.x + m.w / 2, me = G.players[0], two = G.partner(me); me.stocks = 1; me.hp = T.hp; if (two) two.hp = T.hp2; me.facing = 1;
      S.camp = { c, y: m.y, hearts: CAMP.hearts.map((dx, i) => ({ x: c + dx, y: m.y - CAMP.up, on: i >= STAR.hearts - T.hearts, t: -999 })), left: T.hearts, warm: STAR.warm[T.diff - 1], go: 0, next: T.list[T.at].foes.slice(), word: 'Round ' + (T.at + 1) };
    },
    step(S, G) {
      const C = S.camp, me = G.players[0], two = G.partner(me), all = two && two.stocks > 0 ? [me, two] : [me]; for (const p of all) { const l = C.c + CAMP.left, r = C.c + CAMP.gate + 60; if (p.x < l) { p.x = l; if (p.vx < 0) p.vx = 0; } else if (p.x > r) { p.x = r; if (p.vx > 0) p.vx = 0; } }
      for (const h of C.hearts) { const p = h.on && C.go === 0 && all.some(q => q.hp > 0) && all.find(q => G.touch(q, h.x, h.y, CAMP.r)); if (!p) continue;   // nobody takes one for nothing
        h.on = false; h.t = G.matchFrames; C.left--; all.forEach(q => { q.hp = Math.max(0, q.hp - STAR.heal); }); G.emit('sfx', 'heal'); G.emit('fx', 'ring', h.x, h.y, { dur: 20, color: '#ff7a9c', r: 62 }); G.emit('particles', h.x, h.y, 14, 0, ['#ff3b6b', '#ffb3c6', '#ffffff']); }
      if (C.warm > 0 && G.matchFrames % 6 === 0 && me.onGround && Math.abs(me.x - C.c - CAMP.fire) < CAMP.near && all.some(q => q.hp > 0)) { C.warm--; all.forEach(q => { q.hp = Math.max(0, q.hp - 1); }); G.emit('particles', me.x, me.y - 26, 1, 0, ['#ffb03a', '#ffe08a']); }   // it does you good to stand by the fire
      if (C.go > 0) { if (++C.go > CAMP.go) S.done = { score: T.beat }; } else if (me.x > C.c + CAMP.gate) { C.go = 1; G.emit('sfx', 'twinkle'); }
    },
    ko(S, G, p) { G.back(p); },
    view(S) { return { x: S.camp.c + 34, y: S.camp.y - 128, h: 400, w: 880, k: 0.2 }; },
    rows: () => [], hud: S => ['The camp', (T.hearts ? 'A heart heals ' + STAR.heal + '%' : 'No heart left') + (STAR.warm[T.diff - 1] ? ', the fire ' + (S.camp.warm || 'no more') + (S.camp.warm ? '%' : '') : '')],
  };
}
export function starMatch(T) { return T.camp ? starCamp(T) : starRound(T); }
SOLO_MODES.star = { name: 'All-Star', words: 'Everybody there is, on one life and three hearts', plates: 1, more: 'high', show: v => v + ' beaten', rows: () => [], star: true };

// ---- what became of it ----
// w = { won, beat (of this round), t (updates), given, taken, hp, hp2, hearts (camp: those that are left) }
export function starStep(T, w) {   // a round or a stay in the camp is over: the run moves on
  T.hp = w.hp; T.hp2 = w.hp2; if (T.camp) { T.camp = false; T.hearts = Math.min(T.hearts, w.hearts); return T; }
  T.time += w.t; T.given += w.given; T.taken += w.taken; T.beat += w.beat; if (!w.won) T.over = 'lost'; else if (T.at === T.list.length - 1) T.over = 'won'; else { T.at++; T.camp = true; } return T;
}
// The records per fighter: { beat (most opponents beaten in one run), diff (the hardest run that went all the way, 0 = none), and of that one hearts (most left over) and time (fastest, in updates) }.
export function cleanStars(raw, fighters) {
  const out = {}, num = (v, top) => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.min(top, Math.floor(v)) : 0); for (const f of fighters) { const q = raw && typeof raw === 'object' ? raw[f] : null; if (q && typeof q === 'object') out[f] = { beat: num(q.beat, 999), diff: num(q.diff, 5), hearts: num(q.hearts, STAR.hearts), time: num(q.time, 1e9) }; }
  return out;
}
export function starRecord(R, T) {   // writes a run that is over into the records R; true = more of them than ever before, or all of them at a harder level
  const q = R[T.f] || (R[T.f] = { beat: 0, diff: 0, hearts: 0, time: 0 }), more = T.beat > q.beat; q.beat = Math.max(q.beat, T.beat); if (T.over !== 'won' || T.diff < q.diff) return more;
  const harder = T.diff > q.diff; q.hearts = harder ? T.hearts : Math.max(q.hearts, T.hearts); q.time = harder || !q.time ? T.time : Math.min(q.time, T.time); q.diff = T.diff; return more || harder;
}
export function starOpen(D) { return D.openAll === true || starReady(D) >= STAR.needs; }   // D = the save data
export function starReady(D) { return Object.values(D.tour || {}).filter(q => q && q.diff > 0).length; }   // with how many fighters Classic has been cleared
