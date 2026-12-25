import { Math } from '../sim/exact.js';
import { STAGES } from '../data/stages.js';
import { OVERRIDES } from '../sim/kit.js';
import { TARGETS_MODE } from './targets.js';
import { EVENTS } from './events.js';
// The modes for one person (ROADMAP M3-MODE-02, M3-MODE-04, M3-MODE-05): what they are and what they do on every update of the match. Plain state in S, everything else through the game's API G
// (index.html soloApi: players, platforms, stage, matchFrames, keys, rnd, emit, spawnItem, enter, back, leave, add, own, level, slot); no DOM, no Math.random. S.done = { score } ends the match (null = failed).
//   stage(f) = its stage; slots(f, alt) = the line-up (idle: nobody plays it; wire: drawn as an outline); plates = how many damage plates; more = 'high' | 'low' is the better score;
//   show(score) = how it reads; start, step (after every update's hits), ko (somebody left the blast zone); view = a camera of its own { x, y, h (world height shown), w (least width), k (how fast it follows) } or null; hud = [big line, small line]; rows = the results table;
//   optional: f = the only fighter it can be played with, hurts(attacker, move) = false for a hit that does nothing, hazards = the stage's hazards are on
export const soloTime = f => { const s = Math.max(0, f) / 60; return Math.floor(s / 60) + ':' + (s % 60).toFixed(2).padStart(5, '0'); };

// ---- Home-Run Contest: 10 seconds to soften the dummy up behind a barrier, then one launch to the right ----
// A stage of its own: a platform, a gap, and a field without an end. It is no versus stage (`solo`), so the stage lists skip it.
STAGES.homerun = { name: 'Home-Run Field', solo: true, blast: [-150, 20000, 100000, -86], main: { w: 380 }, spawns: [-120, 40, 0, 0], respawns: [-110, -110, -110, -110], bodies: [{ dx: 520, dy: -130, w: 100000, ledges: [false, false] }], camera: { x: 440, y: 200, w: 800, h: 450 } };
export const HOMERUN = { hit: 600, launch: 300, unit: 10, wall: 22 };   // updates behind the barrier, updates to launch it after that, world units per metre, how near the edge the barrier stands
export const HOMERUN_MODE = {
  name: 'Home-Run Contest', words: '10 seconds to soften up the dummy, then send it flying', plates: 2, stage: () => 'homerun', more: 'high', show: v => (v / 10).toFixed(1) + ' m',
  slots: (f, alt) => [{ f, alt, cpu: false }, { f: 'dummy', idle: true }],
  start(S, G) { S.phase = 'hit'; S.t = 0; S.dist = 0; const m = G.platforms[0], p = G.players[1]; p.x = m.x + m.w * 0.62; G.spawnItem('bat', m.x + 34, m.y - 60); },
  step(S, G) {
    const d = G.players[1], m = G.platforms[0], field = G.platforms[1], L = m.x + HOMERUN.wall, R = m.x + m.w - HOMERUN.wall; S.t++; if (S.phase === 'hit' || S.phase === 'launch') S.hp = d.hp; if (d.action && d.action.type === 'knockdown' && d.action.t < d.action.dur - 1 && d.action.t > 14) d.action.t = d.action.dur - 1;   // it is back on its post at once
    if (S.phase === 'hit') {   // the barrier: the dummy bounces off both edges of the platform
      if (d.x < L || d.x > R) { const e = d.x < L ? 1 : -1; d.x = e > 0 ? L : R; if (d.kbVx * e < 0) d.kbVx *= -0.5; if (d.vx * e < 0) d.vx *= -0.5; G.emit('fx', 'ring', d.x - e * HOMERUN.wall, d.y - 10, { dur: 12, color: '#2de2ff', r: 34 }); if (S.t % 4 === 0) G.emit('sfx', 'block'); }
      if (S.t >= HOMERUN.hit) { S.phase = 'launch'; S.t = 0; G.emit('sfx', 'count', true); }
    } else if (S.phase === 'launch') {
      if (d.x > m.x + m.w + 30 && d.y < field.y - 40) { S.phase = 'fly'; S.t = 0; } else if (d.stocks <= 0 || d.x < m.x - 30 || d.y > m.y + 60) S.phase = 'over'; else if (S.t >= HOMERUN.launch && !(d.hitstun > 0) && !(d.hitstop > 0)) S.phase = 'over';
      if (S.phase === 'over') S.t = 0;
    } else if (S.phase === 'fly') {
      S.dist = Math.max(0, Math.round((d.x - (m.x + m.w)) / HOMERUN.unit * 10)); if (d.onGround && d.x > field.x) { S.phase = 'over'; S.t = 0; S.land = d.x; G.emit('fx', 'boom', d.x, d.y + 30, { dur: 24, color: '#ffd23f', r: 60 }); G.emit('shake', 12); G.emit('sfx', 'boom'); } else if (d.y > field.y + 60) { S.phase = 'over'; S.t = 0; S.dist = 0; }
    } else if (S.t > 90) S.done = { score: S.dist };
  },
  ko(S, G, p) { if (p.id === 1) { S.dist = 0; if (S.phase !== 'over') { S.phase = 'over'; S.t = 0; } p.vx = 0; p.vy = 0; p.kbVx = 0; p.kbVy = 0; p.x = G.platforms[0].x + 60; p.y = G.platforms[0].y - 40; } else G.enter(p); },
  view(S, G) { const d = G.players[1]; return S.phase === 'fly' || (S.phase === 'over' && S.land) ? { x: d.x, y: Math.min(d.y, G.platforms[1].y - 60), h: Math.min(620, 420 + Math.hypot(d.kbVx, d.kbVy) * 3), w: 640 } : null; },   // the camera rides with the dummy
  rows(S) { return [['Damage on the dummy', Math.round(S.hp || 0) + '%']]; },
  hud(S) { return S.phase === 'hit' ? [((HOMERUN.hit - S.t) / 60).toFixed(2), 'Soften it up!'] : S.phase === 'launch' ? ['LAUNCH IT!', ((HOMERUN.launch - S.t) / 60).toFixed(1)] : [this.show(S.dist), S.phase === 'over' && !S.land ? 'No distance' : '']; },
};

// ---- Multi-Man: outlines of the fighters come in from above, at most three at a time ----
OVERRIDES.wire = { stats: { takes: 2.6 }, mul: { weight: 0.5, power: 0.4 } };   // takes = how hard every hit launches them, on top of the weight
OVERRIDES.cruel = { stats: { takes: 0.55 }, mul: { power: 1.4 } };
const WIRE_ENTER = 46;   // updates between a KO and the next one dropping in
const multi = (name, words, o) => ({
  name, words, plates: 1, music: 'multiman', stage: () => 'battlefield', more: o.count ? 'low' : 'high', show: v => (o.count ? soloTime(v) : v + (v === 1 ? ' KO' : ' KOs')),
  slots: (f, alt) => [{ f, alt, cpu: false, team: 0 }, ...[1, 2, 3].map(() => ({ f: 'stick', lv: o.cruel ? 9 : 2, team: 1, wire: true }))],
  start(S, G) { S.kos = 0; S.sent = 0; S.wait = [0, 0, 0]; G.players.slice(1).forEach((p, i) => { this.send(S, G, p); p.y -= 90 * i; }); },
  send(S, G, p) { const K = G.keys, m = G.platforms[0]; S.sent++; G.own(p, K[Math.floor(G.rnd() * K.length)]); G.enter(p, m.x + m.w * (0.12 + 0.76 * G.rnd()), m.y - 430); G.add(p, { id: 'wire', use: o.cruel ? 'cruel' : 'wire', until: 'never' }); if (!o.cruel) G.level(p, Math.min(6, 2 + Math.floor(S.sent / (o.count > 10 ? 25 : 8)))); },
  step(S, G) {
    G.players.slice(1).forEach((p, i) => { if (p.stocks > 0 || S.wait[i] === undefined) return; if (S.wait[i] > 0) S.wait[i]--; else if (!o.count || S.sent < o.count) this.send(S, G, p); });
    if (o.count && S.kos >= o.count) S.done = { score: G.matchFrames }; else if (o.time && G.matchFrames >= o.time * 3600) S.done = { score: S.kos }; else if (S.lost) S.done = { score: o.count ? null : S.kos, lost: true };
  },
  ko(S, G, p) { if (p.id === 0) S.lost = true; else { S.kos++; S.wait[p.id - 1] = WIRE_ENTER; } G.leave(p); },
  rows(S, G) { return [['KOs', S.kos], ['Time', soloTime(G.matchFrames)], ['Damage given', Math.round(G.players[0].stats.dealt) + '%'], ['Damage taken', Math.round(G.players[0].stats.taken) + '%']]; },
  hud(S, G) { return [o.count ? S.kos + ' / ' + o.count : S.kos + (S.kos === 1 ? ' KO' : ' KOs'), o.time ? soloTime(o.time * 3600 - G.matchFrames) : soloTime(G.matchFrames)]; },
});
export const SOLO_MODES = {
  targets: TARGETS_MODE,
  homerun: HOMERUN_MODE,
  mm10: multi('10-Man', 'Beat ten outlines as fast as you can', { count: 10 }),
  mm100: multi('100-Man', 'A hundred of them, on one stock', { count: 100 }),
  mm3: multi('3-Minute', 'As many as you can in three minutes', { time: 3 }),
  mm15: multi('15-Minute', 'The same for a quarter of an hour', { time: 15 }),
  mmendless: multi('Endless', 'Until you go down', {}),
  mmcruel: multi('Cruel', 'They hit back, and they hardly fly', { cruel: true }),
  ...Object.fromEntries(EVENTS.map((e, i) => ['ev' + (i + 1), e])),
};
export const CROWD_MODES = Object.keys(SOLO_MODES).filter(k => /^mm/.test(k));   // the six kinds of Multi-Man
export function betterScore(mode, a, b) { return b === undefined || b === null || (mode.more === 'low' ? a < b : a > b); }   // is a better than the record b?
// Records: { mode key: { fighter: score } }; anything else is dropped. An empty object = nothing played yet.
export function cleanRecords(raw, fighters) {
  const out = {}; if (!raw || typeof raw !== 'object') return out;
  for (const k of Object.keys(SOLO_MODES)) for (const f of fighters) { const v = raw[k] && typeof raw[k] === 'object' ? raw[k][f] : undefined; if (typeof v === 'number' && Number.isFinite(v) && v >= 0) (out[k] || (out[k] = {}))[f] = Math.floor(v); }
  return out;
}
