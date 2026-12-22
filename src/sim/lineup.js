// Who plays (ROADMAP M3-ENG-01, M3-RULE-06): line-ups of 2 to 4 slots as plain data, and pure functions on them. index.html keeps the running match's line-up in `lineup`.
// A slot = { f: fighter key, alt: outfit 0-5, cpu: a CPU plays it, lv: its CPU level 1-10 (0 = the title's level), team: 0-2 (-1 = none) }.
export const MAX_SLOTS = 4;
// One colour and one shape per slot (M3-A11Y-01): every pair of the colours stays 20+ apart (CIEDE2000) for protan, deutan and tritan eyes too.
export const SLOT_COLORS = ['#33ccff', '#ff5a5a', '#ffee55', '#8a4bff'];
export const SLOT_SHAPES = ['circle', 'square', 'triangle', 'diamond'];
export const TEAMS = [{ name: 'Red', color: '#ff4d4d' }, { name: 'Blue', color: '#3fa0ff' }, { name: 'Green', color: '#37d67a' }];
// A line-up somebody asks for: at most 4 slots with a known fighter; null when fewer than 2 are left.
export function cleanSlots(list, keys) {
  if (!Array.isArray(list)) return null; const int = (v, lo, hi, d) => (Number.isInteger(v) && v >= lo && v <= hi ? v : d);
  const out = list.filter(q => q && keys.includes(q.f)).slice(0, MAX_SLOTS).map(q => ({ f: q.f, alt: int(q.alt, 0, 5, 0), cpu: !!q.cpu, lv: int(q.lv, 1, 10, 0), team: int(q.team, 0, TEAMS.length - 1, -1) }));
  for (let i = 1; i < out.length; i++) for (let n = 0; n < 5 && out[i].alt > 0 && out.slice(0, i).some(q => q.f === out[i].f && q.alt === out[i].alt); n++) out[i].alt = out[i].alt % 5 + 1;   // the same fighter never wears the same outfit twice (outfit 0 = the slot's own colour)
  return out.length >= 2 ? out : null;
}
// Each human's controls: alone = the 1P keys, the first pad and the touch buttons; several = half a keyboard each for the first two, the n-th pad for the n-th human, touch for the first.
export function seatsOf(slots) {
  const humans = slots.map((q, i) => (q.cpu ? -1 : i)).filter(i => i >= 0), one = humans.length === 1;
  return slots.map((q, i) => { const n = humans.indexOf(i); return n < 0 ? null : { keys: one ? '1p' : n < 2 ? '2p' + n : null, pad: one ? 0 : n, touch: n === 0 }; });
}
// Teams count only when every slot is in one and there are two sides at least.
export function teamsOn(slots) { return slots.every(q => q.team >= 0) && new Set(slots.map(q => q.team)).size > 1; }
