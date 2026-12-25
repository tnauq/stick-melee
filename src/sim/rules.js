import { START_STOCKS, TIME_LIMIT } from '../data/const.js';
// Rule sets (ROADMAP M3-RULE-01 to 04, 07): everything that decides a match apart from who plays and where. Plain data and pure functions; index.html keeps the running match's set in `rules`.
//   mode: 'stock' (last one standing) | 'time' (points: KOs minus falls) | 'stamina' (damage takes HP away, 0 = a stock is gone); stocks 1-99; time in minutes, 0 = no limit; hp = stamina's HP
//   sudden: a tie goes to sudden death (else a 1-stock, 3-minute rematch); ledges: more ledge grabs than that lose when the time runs out (0 = off); sd: points a self-destruct costs in time mode
//   wobble (M2-FTR-TWINS): true = one of the Twins may go on hitting whom the other holds for as long as it lasts, false = after WOBBLE_MAX knees in a row he is free
//   special (M3-MODE-07): SPECIAL_MODES that are on, joined by commas ('' = none; the menu offers one at a time); damage / launch: factors on all damage and all knockback; handicap: 'on' = everybody's 1-9 counts (5 = normal: how hard one launches and is launched, HANDICAP_STEP per point), 'auto' = it moves after every match; pause: false = Start has to be pressed twice; items = how often they fall, without = the kinds that do not ('bat,fan'); hazards, teams, ff (friendly fire) as on the title
export const RULES = { mode: 'stock', stocks: START_STOCKS, time: TIME_LIMIT / 3600, hp: 150, sudden: true, ledges: 0, sd: 1, wobble: true, damage: 1, launch: 1, handicap: 'off', pause: true, items: 'off', without: '', special: '', hazards: false, teams: false, ff: false };
// The special matches (M3-MODE-07). slow / fast: how fast the clock on the wall runs (the match itself is the same, update for update).
export const SPECIAL_MODES = { giant: 'Giant', tiny: 'Tiny', invisible: 'Invisible', sudden: 'Super sudden death', slow: 'Slow motion', fast: 'Lightning', fixed: 'Fixed camera', button: 'Single button' };
export function hasSpecial(r, k) { return !!r.special && r.special.split(',').includes(k); }
export function matchSpeed(r) { return hasSpecial(r, 'slow') ? 0.5 : hasSpecial(r, 'fast') ? 1.5 : 1; }
// The values the menu steps through; a saved set may hold any value in between.
export const RULE_STEPS = {
  mode: ['stock', 'time', 'stamina'], stocks: [1, 2, 3, 4, 5, 6, 8, 10, 15, 25, 50, 99], time: [0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 15, 20, 30, 60, 99], hp: [50, 100, 150, 200, 300], sudden: [true, false],
  ledges: [0, 30, 45, 60, 90, 120], sd: [1, 2], wobble: [true, false], damage: [0.5, 0.75, 1, 1.25, 1.5, 2], launch: [0.5, 0.75, 1, 1.25, 1.5, 2], handicap: ['off', 'on', 'auto'], pause: [true, false], special: ['', ...Object.keys(SPECIAL_MODES)], hazards: [false, true], teams: [false, true], ff: [false, true],
};
export const RULE_PRESETS = {   // owner decision 15
  standard: { name: 'Standard', set: { hazards: true } },
  competitive: { name: 'Competitive', legal: true, set: { stocks: 4, time: 8, sudden: false, ledges: 60, wobble: false, pause: false, ff: true, hazards: false } },
  casual: { name: 'Casual', set: { stocks: 3, time: 0, items: 'medium', hazards: true } },
  timed: { name: '2-minute', set: { mode: 'time', time: 2, items: 'medium', hazards: true } },
  stamina: { name: 'Stamina', set: { mode: 'stamina', stocks: 1, hp: 150, hazards: true } },
};
export const RULE_SETS_MAX = 5;   // sets of the player's own
const between = (v, lo, hi, d) => (typeof v === 'number' && Number.isFinite(v) && v >= lo && v <= hi ? v : d);
export function cleanRules(raw, itemKeys = ['off']) {   // any object -> a complete, valid rule set
  const r = raw && typeof raw === 'object' ? raw : {}, out = Object.assign({}, RULES), int = (v, lo, hi, d) => Math.round(between(v, lo, hi, d));
  if (RULE_STEPS.mode.includes(r.mode)) out.mode = r.mode; if (RULE_STEPS.handicap.includes(r.handicap)) out.handicap = r.handicap;
  out.stocks = int(r.stocks, 1, 99, RULES.stocks); out.time = int(r.time, 0, 99, RULES.time); out.hp = int(r.hp, 1, 999, RULES.hp); out.ledges = int(r.ledges, 0, 999, 0); out.sd = int(r.sd, 1, 2, 1);
  out.damage = between(r.damage, 0.5, 2, 1); out.launch = between(r.launch, 0.5, 2, 1);
  for (const k of ['sudden', 'wobble', 'pause', 'hazards', 'teams', 'ff']) if (typeof r[k] === 'boolean') out[k] = r[k];
  if (typeof r.special === 'string') out.special = Object.keys(SPECIAL_MODES).filter(k => r.special.split(',').includes(k)).filter((k, i, L) => !(k === 'tiny' && L.includes('giant')) && !(k === 'fast' && L.includes('slow'))).join();
  if (itemKeys.includes(r.items)) out.items = r.items; if (typeof r.without === 'string') out.without = [...new Set(r.without.split(',').filter(k => /^[a-z]{2,12}$/.test(k)))].sort().join();
  if (out.mode === 'time' && out.time === 0) out.time = 2;   // a points match needs a clock
  return out;
}
export const WOBBLE_MAX = 4;   // knees in a row (estimate; tournaments counted three to four, or banned it)
export const HANDICAP_STEP = 0.07;   // M3-RULE-07: Melee's handicap changes the knockback and 5 is normal there; the size of a step is an estimate
export function handicapFactor(a, v) { return (1 + (a - 5) * HANDICAP_STEP) / (1 + (v - 5) * HANDICAP_STEP); }   // attacker's and victim's handicap -> factor on the knockback
export function presetRules(key) { return Object.assign({}, RULES, (RULE_PRESETS[key] || RULE_PRESETS.standard).set); }
export function sameRules(a, b) { return Object.keys(RULES).every(k => k === 'teams' || k === 'ff' || a[k] === b[k]); }   // teams are switched on beside the set, not in it
export function presetOf(r) { return Object.keys(RULE_PRESETS).find(k => sameRules(Object.assign(presetRules(k), RULE_PRESETS[k].legal ? {} : { hazards: r.hazards }), r)) || null; }   // null = a set of one's own; whether the stage joins in is asked on the stage screen and changes no name, only Competitive insists on it
export function points(p, r) { const q = p.stats || { kos: 0, falls: 0, sds: 0 }; return q.kos - q.falls - q.sds * r.sd; }   // time mode
// The sides of a match, best first: [{ side, ids, key }]; equal keys = a tie. sideOf(p) = the side a player is on.
export function standings(players, sideOf, r) {
  const S = new Map(); for (const p of players) { const k = sideOf(p); if (!S.has(k)) S.set(k, []); S.get(k).push(p); }
  const sum = (L, f) => L.reduce((n, p) => n + f(p), 0), left = p => (p.stocks > 0 ? Math.floor(p.hp) : 0);
  const key = L => (r.mode === 'time' ? [sum(L, p => points(p, r))] : [r.ledges > 0 && L.some(p => (p.ledgeGrabs || 0) > r.ledges) ? 0 : 1, sum(L, p => Math.max(0, p.stocks)), -sum(L, left)]);
  const cmp = (a, b) => { for (let i = 0; i < a.key.length; i++) if (a.key[i] !== b.key[i]) return b.key[i] - a.key[i]; return a.side - b.side; };
  return [...S].map(([side, L]) => ({ side, ids: L.map(p => p.id), key: key(L) })).sort(cmp);
}
export function newTally() { return { koOf: {}, peak: 0, combo: 0, comboDmg: 0, shield: 0 }; }   // next to p.stats: KOs by victim, highest percent, longest combo (hits, damage), updates behind a shield
