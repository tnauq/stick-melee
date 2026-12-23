import { STAGES } from '../data/stages.js';
export function arenaForm(mf) { const C = STAGES.arena.cycle, per = C.base + C.form, t = mf % per; return t < C.base ? 'base' : C.forms[Math.floor(mf / per) % C.forms.length]; }   // M2-STG-05b (exact name): the active form, a pure function of matchFrames
export function arenaWarn(mf) { const C = STAGES.arena.cycle, per = C.base + C.form, t = mf % per; return (t >= C.base - C.warn && t < C.base) || t >= per - C.warn; }   // M2-STG-05b (exact name): true in the warn updates before each change
export function surfaceY(s, x) { return s.slope ? s.y + Math.max(0, Math.min(s.w, x - s.x)) * s.slope : s.y; }   // M2-STG-08b (exact name): a surface's height at x (flat: s.y)
export function lavaLevel(mf) {   // M2-STG-09 (exact name): how high Lava Temple's lava stands above the floor (negative: below it), a pure function of matchFrames
  const L = STAGES.lavatemple.lava, t = mf % L.every - L.start, peak = L.peaks[Math.floor(mf / L.every) % L.peaks.length], ease = k => k * k * (3 - 2 * k);
  if (t < 0 || t >= L.rise + L.hold + L.fall) return L.low; const k = t < L.rise ? ease(t / L.rise) : t < L.rise + L.hold ? 1 : 1 - ease((t - L.rise - L.hold) / L.fall); return L.low + (peak - L.low) * k;
}
// M2-STG-10 (exact name): where set k of the Floating Isles is at update mf (I = STAGES.isles.isles): dx from its place over the middle; away = it is leaving, gone or not yet on its way in.
export function isleAt(I, k, mf) {
  const T = I.stay + I.move, C = T * I.sets, u = (((mf - k * T) % C) + C) % C, e = x => x * x * (3 - 2 * x);
  if (u < I.stay) return { dx: 0, away: false }; if (u < T) return { dx: -I.step * e((u - I.stay) / I.move), away: true }; if (u < T + I.move) return { dx: -I.step - (I.far - I.step) * e((u - T) / I.move), away: true };
  if (u >= C - I.move) return { dx: I.step * (1 - e((u - C + I.move) / I.move)), away: false }; if (u >= C - 2 * I.move) return { dx: I.step + (I.far - I.step) * (1 - e((u - C + 2 * I.move) / I.move)), away: true };
  return { dx: I.far, away: true };
}
