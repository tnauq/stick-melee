import { STAGES } from '../data/stages.js';
import { arenaWarn, stageFormAt, stagePlatforms } from '../sim/stage.js';
// Signs before a hazard (ROADMAP M3-ART-07b): at least a second and a quarter before a stage hits, blows or carries somebody away, a sign stands where it will happen, on the 3D stages and on the flat ones.
// Pure: the clock of the match in, a list of signs out; index.html draws them. The Mainframe's pipes and Train Top's cars have warnings of their own; nothing in the Secret Forest hurts.
export const SIGN_LEAD = 90;   // updates
const before = (mf, every, at) => { const t = ((mf - at) % every + every) % every; return t >= every - SIGN_LEAD ? every - t : 0; };   // how many updates are left until update `at` of a round, 0 = that is still far away
export function signsAt(key, mf, P, on) {   // P = the platforms now, on = the hazards are on. -> { signs: [{ x, y, dir, left }], ghosts: [platforms that are about to come] }; dir: 1 = from the left to the right, -1 = the other way, 0 = no side
  const S = STAGES[key] || {}, m = P[0], out = { signs: [], ghosts: [] }, put = (x, y, left, dir = 0) => out.signs.push({ x, y, dir, left }), mid = m.x + m.w / 2;
  if (S.cycle && arenaWarn(mf)) {
    const C = S.cycle, per = C.base + C.form, t = mf % per, left = t < C.base ? C.base - t : per - t, here = stageFormAt(key, mf), next = stagePlatforms(key, mf + left), same = (a, b) => Math.abs(a.x - b.x) < 1 && Math.abs(a.y - b.y) < 1 && a.w === b.w;
    if (stageFormAt(key, mf + left) !== here) { P.slice(1).filter(q => !next.some(z => same(q, z))).forEach(q => put(q.x + q.w / 2, q.y - 30, left)); out.ghosts = next.slice(1).filter(z => !P.some(q => same(q, z))); if (!out.signs.length) put(mid, m.y - 150, left); }
  }
  if (!on) return out;
  if (key === 'craneyard') { const B = S.ball, left = before(mf, B.every, B.every - B.dur), dir = Math.floor(mf / B.every) % 2 === 0 ? 1 : -1; if (left) put(mid - dir * m.w * 0.4, m.y - 110, left, dir); }
  if (S.wind) { const W = S.wind, left = before(mf, W.every, W.every - W.dur), dir = Math.floor(mf / W.every) % 2 === 0 ? 1 : -1; if (left) put(mid - dir * m.w * 0.4, m.y - 110, left, dir); }
  if (S.lava) { const left = before(mf, S.lava.every, S.lava.start); if (left) for (const k of [0.06, 0.94]) put(m.x + m.w * k, m.y - 34, left); }
  if (S.isles) { const I = S.isles, left = before(mf, I.stay + I.move, I.stay); if (left) P.filter(q => !q.away).forEach(q => put(q.x + q.w / 2, q.y - 30, left)); }
  return out;
}
