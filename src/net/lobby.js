import { cleanTag } from '../ui/tags.js';
import { cleanRules, presetRules, presetOf, RULE_PRESETS, RULE_STEPS } from '../sim/rules.js';
// What two players settle before an online match (M4-NET-06, M4-NET-07). Pure. Whatever comes from the other side is taken apart here and put together again from known values.
// K = what this version of the game knows: { fighters, stages, items (how often they fall), hats, trails (whose trails there are) }
const whole = (v, lo, hi, d) => (Number.isInteger(v) && v >= lo && v <= hi ? v : d);
export const WAIT_SAY = 2500, WAIT_END = 12000, WAIT_AWAY = 30000;   // milliseconds without a sign of life: say that we wait; give up; give up on somebody who has told us that his game is in the background
export function onlineRules(set, items) { return Object.assign(cleanRules(set, items), { pause: false, handicap: 'off', teams: false }); }   // nobody can stop the clock, nobody has a handicap
export function cleanPick(o, K) { const q = o && typeof o === 'object' ? o : {}, f = K.fighters.includes(q.f) ? q.f : K.fighters[0]; return { f, alt: whole(q.alt, 0, 5, 0), hat: K.hats.includes(q.hat) ? q.hat : null, trail: q.trail === f && K.trails.includes(f) ? f : null, ...(cleanTag(q.tag) ? { tag: q.tag } : {}) }; }
export function cleanMatch(o, K) {   // the match the host proposes -> one that both games can play, or null
  if (!o || typeof o !== 'object' || !Array.isArray(o.slots) || o.slots.length !== 2 || !o.slots.every(q => q && K.fighters.includes(q.f)) || !K.stages.includes(o.stage) || !Number.isInteger(o.seed) || !Number.isInteger(o.round)) return null;
  const P = o.slots.map(q => cleanPick(q, K)); return { slots: P.map(q => ({ f: q.f, alt: q.alt })), wear: P.map(q => ({ hat: q.hat, trail: q.trail })), rules: onlineRules(o.rules, K.items), stage: o.stage, seed: o.seed >>> 0, round: o.round & 255 };
}
// The rules of a game in the list: a few small numbers, so that nobody can write words there. The first one says which of the known sets it is (0 = one of the host's own).
export function rulesShort(r, items) { return [Object.keys(RULE_PRESETS).findIndex(k => presetOf(Object.assign({}, r, { pause: RULE_PRESETS[k].set.pause !== false })) === k) + 1, RULE_STEPS.mode.indexOf(r.mode), r.stocks, r.time, Math.max(0, items.indexOf(r.items)), r.hazards ? 1 : 0]; }
export function rulesLong(L, items) {   // -> { name, rules }
  const a = Array.isArray(L) ? L : [], k = Object.keys(RULE_PRESETS)[whole(a[0], 1, 99, 0) - 1]; if (k) return { name: RULE_PRESETS[k].name, rules: onlineRules(presetRules(k), items) };
  return { name: 'Own rules', rules: onlineRules({ mode: RULE_STEPS.mode[whole(a[1], 0, 2, 0)], stocks: whole(a[2], 1, 99, 4), time: whole(a[3], 0, 99, 8), items: items[whole(a[4], 0, items.length - 1, 0)], hazards: a[5] === 1 }, items) };
}
export function wantDelay(ping) { return ping < 100 ? 2 : ping < 170 ? 3 : 4; }   // how many updates later the own presses count when the player leaves it to the game: a little more over a long way, so that there is less to play again
export function pingWords(ping) { return ping < 60 ? 'like next to you' : ping < 120 ? 'good' : ping < 200 ? 'far away' : 'very far away'; }
