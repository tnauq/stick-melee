// What every companion of src/sim/crew.js uses: falling and lying, biting, what is lying on the floor.
import { Math } from './exact.js';
import { surfaceY } from './stage.js';
export const ownOf = p => p.own || (p.own = {});
export const clampTo = (v, a, b) => Math.max(a, Math.min(b, v));
// Falls and lies: gravity g, `rub` = what is left of its speed per update on the ground, `hop` = how much of a fall comes back up. q.rest = it lies on something.
export function crewFall(q, G, { g = 0.5, rub = 0.9, hop = 0, most = 15 } = {}) {
  const py = q.y; q.vy = Math.min(most, (q.vy || 0) + g); q.x += q.vx; q.y += q.vy; q.rest = false;
  for (const s of G.platforms()) {
    if (s.gone || q.x < s.x || q.x > s.x + s.w || G.holed(s, q.x)) continue; const y = surfaceY(s, q.x), steep = Math.abs((s.slope || 0) * q.vx) + 1.5;
    if (py + q.r <= y + steep && q.y + q.r >= y) { q.y = y - q.r; if (hop && q.vy > 3) q.vy = -q.vy * hop; else { q.vy = 0; q.rest = true; } q.vx *= rub; if (Math.abs(q.vx) < 0.12) q.vx = 0; return; }
    if (!s.soft && s.depth && q.y > y + 4 && q.y < y + s.depth && py > y) { const l = q.x - s.x < s.x + s.w - q.x; q.x = l ? s.x - 1 : s.x + s.w + 1; q.vx = Math.abs(q.vx) * (l ? -0.5 : 0.5); return; }   // the side of a body: it bounces off
  }
}
export const crewOut = (q, G) => { const Z = G.zone(); return q.x < Z.left || q.x > Z.right || q.y > Z.bottom || q.y < Z.top - 200; };
export function crewFoes(q, G) { const p = G.body(q.owner); return p ? G.foes(p).filter(v => G.free(v)) : []; }
// Whoever it touches is hit, the same one again after `every` updates at the earliest. Returns who.
export function crewBite(q, G, H, every = 40, r = q.r) {
  let got = null; for (const v of crewFoes(q, G)) { if (!G.near(q.x, q.y, r, v)) continue; const B = q.bit || (q.bit = {}); if (B[v.id] !== undefined && G.mf() - B[v.id] < every) continue; B[v.id] = G.mf(); G.strike(q.owner, v, H, q.x, q.y, Math.abs(q.vx || 0) > 1 ? Math.sign(q.vx) : 0); got = v; } return got;
}
// Something on the floor that people on the ground run into: whoever stands or walks within q.wide of it.
export function crewUnder(q, G) { return crewFoes(q, G).filter(v => v.onGround && !v.ledge && Math.abs(v.x - q.x) < q.wide && Math.abs(v.y + 40 - (q.y + q.r)) < 16); }
export function crewNew(p, G, S, kind, o) { return S.spawnProjectile(p, { crew: true, calm: true, clanks: false, reflectable: false, absorbable: false, pierce: true, ground: 'stop', kind, life: 1e6, r: 14, x: p.x, y: p.y, ...o }); }
