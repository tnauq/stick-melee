import { STAGES } from '../data/stages.js';
import { WORLD_W, WORLD_H, STAGE_DEPTH } from '../data/const.js';
import { putPiece } from './living.js';
export function arenaForm(mf) { const C = STAGES.arena.cycle, per = C.base + C.form, t = mf % per; return t < C.base ? 'base' : C.forms[Math.floor(mf / per) % C.forms.length]; }   // M2-STG-05b (exact name): the active form, a pure function of matchFrames
export function arenaWarn(mf) { const C = STAGES.arena.cycle, per = C.base + C.form, t = mf % per; return (t >= C.base - C.warn && t < C.base) || t >= per - C.warn; }   // M2-STG-05b (exact name): true in the warn updates before each change
export function surfaceY(s, x) { return s.slope ? s.y + Math.max(0, Math.min(s.w, x - s.x)) * s.slope : s.y; }   // M2-STG-08b (exact name): a surface's height at x (flat: s.y)
export function stageFormAt(key, mf) { const S = STAGES[key] || STAGES.battlefield; return S.cycle ? arenaForm(mf) : 'base'; }   // M2-ENG-01ak (exact name): the form whose platforms are out at update mf
export function isleTo(q) { const A = isleAt(STAGES.isles.isles, q.set, 0); q.x = q.x0 + A.dx; q.away = A.away; return q; }   // M2-STG-10 (exact name): puts a piece of the Floating Isles where a match begins; stepPlatforms takes it from there
const PIECE = ['load', 'scale', 'tip', 'bounce', 'roll', 'wall', 'look'];   // M2-STG-14: what a piece of a living stage can do (src/sim/living.js)
function livingPlatforms(S, mf, hazards) {   // (exact name) the same list for a stage that lives: every piece knows its place and is put where it is at update mf
  const mainX = (WORLD_W - S.main.w) / 2, mainY = WORLD_H * 0.68, piece = (b, o) => { for (const k of PIECE) if (b[k] !== undefined) o[k] = b[k]; Object.assign(o, { slope: b.slope || 0, motion: b.motion || null, x0: mainX + (b.dx || 0), y0: mainY - (b.dy || 0), x: 0, y: 0, w: b.w }); if (b.motion && b.motion.keys && b.motion.keys[0][3] !== undefined) o.tilts = true; const n = putPiece(o, mf, hazards); o.x = n.x; o.y = n.y; if (n.gone) o.gone = 1; return o; };
  const L = [piece(S.main, { h: 18, main: true, soft: false, depth: S.main.depth || STAGE_DEPTH, ledges: S.main.ledges || [true, true] }), ...(S.bodies || []).map(b => piece(b, { h: 18, main: true, soft: false, depth: b.depth || STAGE_DEPTH, ledges: b.ledges || [true, true] })), ...(S.plats || []).map(q => piece(q, { h: 12, soft: true }))];
  if (S.ice) L[0].ice = S.ice.panels.map(() => ({ n: 0, t: 0, at: -99 })); return L;
}
export function stagePlatforms(key, mf, hazards = false) {   // M2-ENG-01ak (exact name): the platform list of stage key at update mf (was getPlatforms' body; pure)
  const S = STAGES[key] || STAGES.battlefield, mainW = S.main.w;   // M2-STG-00a: geometry from the stage data, no stage-name branches
  if (S.lives) return livingPlatforms(S, mf, hazards);
  const mainX = (WORLD_W - mainW) / 2, mainY = WORLD_H * 0.68;
  const form = stageFormAt(key, mf);   // M2-STG-05c: only the current form's platforms
  return [{ x: mainX, y: mainY, w: mainW, h: 18, main: true, soft: false, depth: STAGE_DEPTH, ledges: S.main.ledges || [true, true] }].concat((S.bodies || []).filter(b => !b.form || b.form === form).map(b => ({ x: mainX + b.dx, y: mainY - b.dy, w: b.w, h: 18, main: true, soft: false, depth: b.depth || STAGE_DEPTH, ledges: b.ledges || [true, true], track: b.track || 0, motion: b.motion || null, set: b.set, x0: mainX + b.dx, y0: mainY - b.dy })))   // M2-STG-08c: S.bodies [{ dx, dy, w, depth, ledges }] = more solid bodies, offsets like plats
    .concat((S.plats || []).filter(q => !q.form || q.form === form).map(q => ({ x: mainX + q.dx, y: mainY - q.dy, w: q.w, h: 12, soft: true, slope: q.slope || 0, motion: q.motion || null, set: q.set, x0: mainX + q.dx, y0: mainY - q.dy }))).map((q, i) => (S.isles ? isleTo(Object.assign(q, { motion: { isle: true } }, i ? {} : { set: 0, x0: mainX, y0: mainY })) : q));   // M2-STG-00c: motion { ax, ay, period } around (x0, y0)
}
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
// M3-BOSS-02 (exact name): what the Mainframe's pipes and cut cables do at update mf of the match. L = STAGES.mainframe.leaks, every = the updates of one round (0 = the hazards are off). A negative t = it is still warning.
//   pour = the joint that bursts { x (from the main body's left edge), t }; pool = the puddle it leaves { x, r (half its width now), live, soon (under current, or about to be) }; wire = the cable that goes live { x, t }; null = nothing there
export function leaksAt(mf, L, every) {
  const out = { pour: null, pool: null, wire: null }; if (!every) return out;
  const n = Math.floor(mf / every), t = mf % every, x = L.joints[(n * 2 + Math.floor(n / 3)) % 3], X = L.wires[(n + Math.floor(n / 2)) % 2], a = t - Math.round(every * 0.36), b = t - Math.round(every * 0.74), end = L.pour + L.pool;
  if (a >= -L.warn && a < L.pour) out.pour = { x, t: a }; if (b >= -L.warn && b < L.live) out.wire = { x: X, t: b };
  if (a >= 14 && a < end + 40) { const r = L.poolW / 2 * Math.min(1, (a - 14) / 50) * (a < end ? 1 : 1 - (a - end) / 40), near = !!out.wire && Math.abs(X - x) < L.poolW / 2 + L.wireR + 12; out.pool = { x, r, live: near && b >= 0 && a < end, soon: near && b < 0 && a - b < end }; }
  return out;
}
// M2-STG-12 (exact name): which of the Secret Forest's three caps has swallowed a spring at update mf. C = STAGES.forest.caps. i = its place in the stage's plats, t = updates since it went off (negative: it is still warning); null = none of them.
export function capsAt(mf, C) { const n = Math.floor(mf / C.every), t = mf % C.every - C.start; return t < -C.warn || t >= C.on ? null : { i: C.order[n % C.order.length], t }; }
