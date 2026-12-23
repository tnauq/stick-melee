// The geometry behind the CPU's move choice (ROADMAP M2-CPU-*): where both bodies will be, which circle of a move gets there first, and how good that is.
// Pure functions. index.html cpuReach() measures the circles with the game's own poses, cpuPick() rolls the dice.
import { Math } from './exact.js';
import { meleeKB } from './hit.js';

// Where a body will be after 1..n updates if nobody touches its stick: b = { x, y, vx, vy, kx, ky (knockback), g, max, floor (standing y under it, null = none), air, fr (ground friction), decay }.
export function driftPath(b, n) {
  const out = []; let { x, y, vx, vy, kx, ky, air } = b, landed = 0;
  for (let i = 1; i <= n; i++) {
    if (air) {
      const k = Math.hypot(kx, ky), d = k > 0 ? Math.max(0, k - b.decay) / k : 0; vy = Math.min(b.max, vy + b.g); kx *= d; ky *= d; y += vy + ky;
      if (b.floor !== null && y >= b.floor && vy + ky > 0) { y = b.floor; air = false; landed = i; }
    } else { vx *= b.fr; kx *= 0.8; }
    x += vx + kx; out.push({ x, y, landed });
  }
  return out;
}
// The first circle of a move that touches the target: list = cpuReach's circles (by frame, strongest first), cap = the target's body { x1, y1, x2, y2, r } around its own point; m = how deep it must go in.
export function firstHit(list, face, me, foe, cap, air, m = 4) {
  for (const h of list) {
    const a = me[h.f - 1], b = foe[h.f - 1]; if (!a || !b || (air && a.landed)) break;
    const px = a.x + h.x * face - b.x - cap.x1, py = a.y + h.y - b.y - cap.y1, sx = cap.x2 - cap.x1, sy = cap.y2 - cap.y1, u = Math.max(0, Math.min(1, (px * sx + py * sy) / (sx * sx + sy * sy || 1)));
    if (Math.hypot(px - sx * u, py - sy * u) <= h.r + cap.r - m) return h;
  }
  return null;
}
// How good a connecting circle is: damage for its speed, much more once it can take the stock. v = { hp, weight, off (over the void), hitstun, shield }, stale = how often the move is in the stale queue.
export function pickScore(h, v, stale) {
  const kb = meleeKB(v.hp + h.dmg, h.dmg, h.bkb, h.kbg, v.weight), spike = h.angle > 225 && h.angle < 315; let q = (h.dmg + 3) / (h.f + 6) * Math.pow(0.8, stale); if (v.stuck > h.f + 2) q = Math.pow((h.dmg + 3) / 8, 2);   // it cannot get away: the hardest hit that lands in time
  if (spike) q *= v.off ? 20 : 0.6; else if (kb > 125 && !v.shield) q *= 1 + Math.min(5, (kb - 125) / 15);
  if (v.hitstun > 0 && h.f > v.hitstun + 1) q *= 0.15;   // not a true combo
  return v.shield ? q * (h.shield || 1) : q;
}
