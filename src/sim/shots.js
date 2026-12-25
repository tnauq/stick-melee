// Everything that flies on its own: shots, how they step, clash, bounce and hit.
import { Math } from './exact.js';
import { CLANK_RANGE, POWERSHIELD_FRAMES, POWERSHIELD_REFLECT, PROJ_BOUNCE, PROJ_MAX } from '../data/const.js';
import { ITEM_KINDS } from '../data/item-kinds.js';
import { ITEM_TYPES } from '../data/items.js';
import { SPORES } from '../data/moves.js';
import { stepCrew } from './crew.js';
import { hop, stickPearl } from './gadgets.js';
import { holed } from './living.js';
import { surfaceY } from './stage.js';
import { allied, blastZone, emit, mayHit, platforms, players, projectiles, projectilesTo } from './world.js';
import { activeHitboxes, atkData, circleHitsCapsule, hurtCapsule, moveBoxes } from './body.js';
import { isIntangible, queueHit, shieldLight, trip } from './blows.js';
import { itemBlast, openItem } from './things.js';
import { gadgetApi, simApi } from './moves.js';

export function spawnProjectile(owner, o) {   // M2-ENG-03a (exact name): o = { x, y, vx, vy, g, life, r, dmg, bkb, kbg, angle }; null when PROJ_MAX are live
  if (projectiles.length >= PROJ_MAX && !o.crew) return null;
  const q = { owner: owner.id, x: o.x, y: o.y, vx: o.vx || 0, vy: o.vy || 0, g: o.g || 0, life: o.life || 60, r: o.r || 6, dmg: o.dmg || 0, bkb: o.bkb || 0, kbg: o.kbg == null ? 100 : o.kbg, angle: o.angle == null ? 361 : o.angle, ground: o.ground || 'destroy', clanks: o.clanks !== false, reflectable: o.reflectable !== false, absorbable: o.absorbable !== false, pierce: !!o.pierce, hit: [] };
  if (q.ground === 'slide') q.slide = q.vx; if (o.blast) q.blast = o.blast;   // M2-FTR-HOOK: { at, r }: for its last `at` updates it is a blast of radius r
  if (o.grow) { q.grow = o.grow; q.most = o.most; } if (o.sway) q.sway = o.sway; if (o.drag) q.drag = o.drag; if (o.back) q.back = o.back; if (o.cloud) q.cloud = true; if (o.dose) q.dose = o.dose;   // M2-FTR-SHROOM: grows to `most`, waves up and down, slows down, comes back to its owner ({ at: life left when it turns, v: speed }), a cloud (stepSpores), what a hit adds to the dose
  if (o.crew) { q.crew = true; q.calm = !!o.calm; Object.assign(q, o.more); }   // M2-FTR-MORE: a companion or something left behind: src/sim/crew.js moves it; calm = it hurts nobody by itself
  if (o.flinch === false) q.flinch = false; if (o.kind) q.kind = o.kind; if (o.hops !== undefined) q.hops = o.hops;   // M2-FTR-VOLT: flinch false = damage only; kind = how it is drawn; M2-FTR-SLICK: hops = how often a 'bounce' one bounces
  projectiles.push(q); return q;
}
function projGround(q, py) {   // M2-ENG-03d (exact name): stage contact after the move (py = y before it); false = destroyed
  if (q.ground === 'pass') return true;   // M2-FTR-SHROOM: goes through everything
  for (const s of platforms) {
    if (q.x + q.r <= s.x || q.x - q.r >= s.x + s.w) continue;
    if (holed(s, q.x)) continue; const sy = surfaceY(s, q.x), above = py + q.r <= sy + 0.01 && q.y + q.r > sy;   // crossed the top surface this update (M2-STG-08d: +0.01 tolerance for slope carry)
    if (s.soft) { if (!above || q.ground === 'destroy') continue; }   // soft platforms catch only 'stop' / 'bounce', from above
    else if (!above) { if (q.y + q.r > s.y && q.y - q.r < s.y + s.depth) { if (q.ground !== 'slide') return false; q.slide = -q.slide; q.vx = -q.vx; q.x += q.vx * 2; } continue; }   // M2-ITM-10: a sliding item bounces off a wall   // the main body's side or underside
    if (q.ground === 'destroy') return false;
    q.y = sy - q.r; if (q.ground === 'slide') { q.vy = 0; q.vx = q.slide; } else if (q.ground === 'stop') { q.vx = 0; q.vy = 0; q.rest = true; } else if (q.hopper) { const K = ITEM_KINDS[q.item]; if (q.hops <= 1) { itemBlast(q.x, q.y, -1, K.burst); return false; } hop(q, K); q.vy = -Math.max(7.4, Math.min(12, q.vy)); if (q.hops < K.hops - 1) q.owner = -1; emit('sfx', 'key', 2.6 - q.hops * 0.2); } else { if (q.hops !== undefined && --q.hops < 0) return false; q.vy = -q.vy * PROJ_BOUNCE; }
  }
  return true;
}
export function stepProjectiles() {   // M2-ENG-03a (exact name): gravity, move, age; removed at life 0 or past a blast line
  const bz = blastZone();
  projectiles.forEach(q => { if (!q.blast || q.life !== q.blast.at + 1) return; q.r = q.blast.r; q.vx = q.vy = q.g = 0; q.y -= 8; q.hit = []; q.clanks = false; emit('fx', 'ring', q.x, q.y, { dur: 16, color: '#ffcf5a', r: q.r + 14 }); emit('fx', 'puff', q.x, q.y, { dur: 22, r: q.r * 0.8 }); emit('sfx', 'boom'); emit('shake', 4);
    const p = players[q.owner]; if (p && p.stocks > 0 && !p.action && !(p.hitstun > 0) && Math.hypot(p.x - q.x, p.y + 20 - q.y) < q.r + 26) { p.vy = -11; p.onGround = false; p.fastFalling = false; } });   // M2-FTR-HOOK: it goes off; its owner is only lifted
  stepCrew(simApi);   // M2-FTR-MORE: a moon, a kite, a shield on the floor ...
  projectiles.forEach(q => { if (q.grow) q.r = Math.min(q.most, q.r + q.grow); if (q.drag) { q.vx *= q.drag; q.vy *= q.drag; } if (q.sway) q.vy = q.sway * Math.cos(q.life * 0.16); if (q.back) flyBack(q); });
  projectilesTo(projectiles.filter(q => { if (q.crew) return --q.life > 0; const py = q.y; q.vy += q.g; q.x += q.vx; q.y += q.vy; q.life--; return q.life > 0 && q.x > bz.left && q.x < bz.right && q.y > bz.top && q.y < bz.bottom && ((q.blast && q.life <= q.blast.at) || projGround(q, py)); }));
}
function flyBack(q) {   // M2-FTR-SHROOM (exact name): his cap: slower and slower, then home, wherever he is by then; it hits on both ways, and on the way home towards him
  const B = q.back, o = players[q.owner]; if (q.life > B.at) { q.vx *= 0.955; q.vy *= 0.955; return; } if (q.life === B.at) { q.hit = []; q.dmg *= 0.8; } if (!o || o.stocks <= 0) { q.life = Math.min(q.life, 12); return; }
  const dx = o.x - q.x, dy = o.y - 40 - q.y, d = Math.hypot(dx, dy) || 1, v = Math.min(B.v * 1.2, 2 + (B.at - q.life) * 0.6); q.vx = dx / d * v; q.vy = dy / d * v; if (d < 26) { q.life = 1; emit('sfx', 'key', 1.6); }
}
export function projectileClashes() {   // M2-ENG-03f (exact name): an active melee hitbox cancels another player's projectile within CLANK_RANGE; the attacker is not affected
  projectilesTo(projectiles.filter(q => {
    if (!q.clanks && !q.reflectable && !q.absorbable) return true;   // M2-MECH-02a M2-MECH-02b: reflectors and absorbers check it too
    for (const op of players) {
      if (op.id === q.owner || op.stocks <= 0 || op.hitstop > 0 || !op.attackType || allied(q.owner, op.id)) continue;
      const boxes = activeHitboxes(op), defs = moveBoxes(op);
      for (let k = 0; k < boxes.length; k++) {
        const def = defs[boxes[k].k], data = atkData(op, def); if (data.grab) continue;
        const touch = Math.hypot(q.x - boxes[k].x, q.y - boxes[k].y) < q.r + boxes[k].r, rf = def.reflect;   // M2-MECH-02a
        if (touch && def.store && q.absorbable && !(op.stored && op.stored.n >= def.store)) { op.stored = { n: (op.stored ? op.stored.n : 0) + 1, d: (op.stored ? op.stored.d : 0) + q.dmg }; emit('fx', 'star', q.x, q.y); emit('sfx', 'heal'); return false; }   // M2-FTR-GLITCH: a circle that keeps what it swallows (the box of his down B)
        if (touch && def.absorb > 0 && q.absorbable) { op.hp = Math.max(0, op.hp - q.dmg * def.absorb); emit('fx', 'star', q.x, q.y); emit('sfx', 'block'); return false; }   // M2-MECH-02b: an absorber circle eats it and heals its owner
        if (touch && rf > 0 && q.reflectable) { q.owner = op.id; q.vx = -q.vx; q.dmg *= rf; q.hit = []; emit('fx', 'ripple', q.x, q.y); emit('sfx', 'block'); return true; }   // M2-MECH-02a: a reflector circle sends it back as the reflector's
        if (q.clanks && touch && !def.noHit && q.dmg <= (data.dmg || 0) + CLANK_RANGE) { emit('fx', 'clank', q.x, q.y); emit('sfx', 'block'); return false; }
      }
    }
    return true;
  }));
}
export function projHitter(q) {   // M2-ENG-03b (exact name): stand-in attacker of a projectile hit (owner's id / stats; the projectile's place and direction); hitlag and pushback land on it, not on the owner
  const o = players[q.owner];
  return { id: q.owner, x: q.x, y: q.y, facing: Math.sign(q.vx) || (o ? o.facing : 1), hitstop: 0, onGround: false, attackType: null, attackFrame: 0, action: null, stats: o ? o.stats : null, staleQueue: [], fighter: o ? o.fighter : null, color: o ? o.color : '#fff', shot: q.kind || null };
}
export function projectileClanks() {   // M2-ENG-03c (exact name): two projectiles of different owners that touch clank by the hitbox priority rule (CLANK_RANGE)
  const dead = new Set();
  for (let i = 0; i < projectiles.length; i++) for (let j = i + 1; j < projectiles.length; j++) {
    const a = projectiles[i], b = projectiles[j];
    if (a.owner === b.owner || allied(a.owner, b.owner) || !a.clanks || !b.clanks || Math.hypot(a.x - b.x, a.y - b.y) >= a.r + b.r) continue;
    if (a.dmg <= b.dmg + CLANK_RANGE) dead.add(a);
    if (b.dmg <= a.dmg + CLANK_RANGE) dead.add(b);
    emit('fx', 'clank', (a.x + b.x) / 2, (a.y + b.y) / 2);
  }
  if (dead.size) projectilesTo(projectiles.filter(q => !dead.has(q)));
}
export function projectileHits() {   // M2-ENG-03b (exact name): each projectile hits the first other player its circle touches, then is destroyed
  projectilesTo(projectiles.filter(q => {
    for (const op of players) {
      if (q.cloud || q.calm || (op.id === q.owner && !(q.any && q.age > 24)) || q.hit.includes(op.id) || op.stocks <= 0 || !mayHit(q.owner, op) || isIntangible(op) || (op.action && op.action.type === 'grabbed')) continue;
      if (!circleHitsCapsule(q.x, q.y, q.r, hurtCapsule(op))) continue;
      if (q.reflectable && op.shielding && shieldLight(op) === 0 && op.shieldAge >= 1 && op.shieldAge <= POWERSHIELD_FRAMES) { q.owner = op.id; q.vx = -q.vx; q.dmg *= POWERSHIELD_REFLECT; op.powershieldT = 12; op.flash = 6; emit('powershield', op.id); return true; }   // M2-ENG-03c: powershield reflect (same condition as applyHit's), no shield damage
      if (q.item && ITEM_TYPES[q.item].blast) { itemBlast(q.x, q.y, q.owner, ITEM_TYPES[q.item]); return false; }
      queueHit(projHitter(q), op, q.dmg, q.bkb, q.angle, q.kbg, q.flinch === false ? { noFlinch: true } : q.item && (ITEM_KINDS[q.item] || {}).hat ? { cone: ITEM_KINDS[q.item].hat } : {}); if (q.dose && !op.shielding && !(op.trip > 0)) { op.dose = (op.dose || 0) + q.dose; if (op.dose >= SPORES.dose) trip(op); }   // M2-FTR-SHROOM
      { const K = q.item && ITEM_KINDS[q.item]; if (K && (K.critters || (K.open && (!K.hp || q.hard)))) { openItem(q.item, q.x, q.y, q.owner); return false; } }   // M2-ITM-02 / 03 / 17: contact opens it
      if (q.kind === 'pearl' && !op.shielding) stickPearl(op, gadgetApi);
      if (q.pierce) { q.hit.push(op.id); continue; }   // M2-ENG-03e: a piercing projectile flies on and never touches this player again
      return false;
    }
    return true;
  }));
}
