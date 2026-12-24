import { STAGES } from '../data/stages.js';
import { arenaWarn, stageFormAt, stagePlatforms } from '../sim/stage.js';
import { actShape } from '../sim/living.js';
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
  if (S.lives) livingSigns(S, m, mf, P, put);
  if (S.isles) { const I = S.isles, left = before(mf, I.stay + I.move, I.stay); if (left) P.filter(q => !q.away).forEach(q => put(q.x + q.w / 2, q.y - 30, left)); }
  return out;
}
function livingSigns(S, m, mf, P, put) {   // M2-STG-14: before every hazard of a living stage, before a trapdoor opens and before a piece that carries somebody away sets off (motion.leave)
  const mid = m.x + m.w / 2; (S.acts || []).concat(S.holes || []).forEach(A => {
    const left = before(mf, A.every, A.at); if (!left || A.quiet) return; const n = Math.floor((mf + left - A.at) / A.every), B = A.alt ? Object.assign({}, A, A.alt[A.pick ? A.pick[n % A.pick.length] : n % A.alt.length]) : A;
    if (B.w) { put(m.x + B.dx + B.w / 2, m.y - 34, left); return; } if (B.on) { B.on.forEach(i => put(P[i].x + P[i].w / 2, P[i].y - 30, left)); return; } if (B.away) { for (const d of [-1, 1]) put(mid + d * m.w * 0.2, m.y - 60, left, d); return; }
    const F = actShape({ A: B, t: 0 }, m, 0), [l, t, r, b] = F.box || [F.ball[0] - F.ball[2], F.ball[1] - F.ball[2], F.ball[0] + F.ball[2], F.ball[1] + F.ball[2]], dir = B.move ? (B.hit && B.hit.dir === -1 ? -1 : 1) : B.push ? Math.sign(B.push[0]) : 0, x0 = Math.max(l, m.x), x1 = Math.min(r, m.x + m.w), gap = (l + r) / 2;
    if (B.move) put(mid - dir * m.w * 0.4, m.y - 70, left, dir); else if (r - l > m.w && dir) put(mid - dir * m.w * 0.4, m.y - 110, left, dir); else put(x1 > x0 ? (x0 + x1) / 2 : gap, Math.min(m.y - 34, b - 4), left, dir);
  });
  P.forEach(q => { const M = q.motion, left = M && M.leave ? before(mf + (M.phase || 0), M.every, M.leave) : 0; if (left && !q.gone) put(q.x + q.w / 2, q.y - 30, left); });
}
