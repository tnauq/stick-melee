// What the seventeen fighters of owner decision 47 bring along (ROADMAP M2-FTR-MORE): companions, things they leave lying about, and what they are all the time.
// A companion is an entry of `projectiles` with `crew: true`: plain data, so snapshots and rollback carry it like any shot. MATES[kind](q, p, G, S) moves it once per update (p = its owner); `calm` = it hurts nobody by touch, `stays` = it outlives its owner's stock.
// A trait (`trait: '<key>'` in a kit) is TRAITS[key]: step(p, G, S) every update; guard(p, from, dmg, o, G, S) true = this hit does nothing; hurt(p, dealt, from, o, G, S) true = he takes it without a flinch; struck(p, victim, dealt, o, G, S).
// What a fighter keeps between his moves is p.own (gone with the stock). S = simApi, G = S.G = crewApi (index.html).
import { CREW_A, TRAITS_A } from './crew-a.js';
import { CREW_B, TRAITS_B } from './crew-b.js';
import { CREW_C, TRAITS_C } from './crew-c.js';

export const MATES = Object.assign({}, CREW_A, CREW_B, CREW_C), TRAITS = Object.assign({}, TRAITS_A, TRAITS_B, TRAITS_C);
export function stepCrew(S) { const G = S.G; for (const q of G.shots().slice()) { if (!q.crew || !MATES[q.kind]) continue; const p = G.body(q.owner); if (p) MATES[q.kind](q, p, G, S); } }
export function stepTrait(p, S) { const T = TRAITS[p.s.trait]; if (T && T.step) T.step(p, S.G, S); }
export function traitGuard(p, from, dmg, o, S) { const T = TRAITS[p.s.trait]; return !!(T && T.guard) && T.guard(p, from, dmg, o, S.G, S); }
export function traitTold(a, v, dealt, o, S) { const A = a && a !== v && a.s.trait ? TRAITS[a.s.trait] : null, T = v.s && v.s.trait ? TRAITS[v.s.trait] : null; if (A && A.struck) A.struck(a, v, dealt, o, S.G, S); return !!(T && T.hurt) && T.hurt(v, dealt, a, o, S.G, S) === true; }
