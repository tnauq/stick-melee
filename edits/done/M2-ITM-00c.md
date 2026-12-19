ITEM: M2-ITM-00c
CHANGELOG:
- Set q.rest = true on 'stop' ground contact in projGround
- Added ITEM_THROW and throwItem() before heldItem (soft/hard by smashFlick, 4 dirs)
- In stepItems, convert resting thrown projectiles back to ground items before hit pass
- In controlPlayer, A while holding item throws it (ground or air) and returns
- TODO: M2-ITM-00c: held item thrown on A, rest becomes item again
- Deviation: none

<<<<<<< SEARCH
    if (q.ground === 'destroy') return false;
    q.y = s.y - q.r; if (q.ground === 'stop') { q.vx = 0; q.vy = 0; } else q.vy = -q.vy * PROJ_BOUNCE;
  }
  return true;
=======
    if (q.ground === 'destroy') return false;
    q.y = s.y - q.r; if (q.ground === 'stop') { q.vx = 0; q.vy = 0; q.rest = true; } else q.vy = -q.vy * PROJ_BOUNCE;
  }
  return true;
>>>>>>> REPLACE

<<<<<<< SEARCH
function heldItem(p) { return items.find(it => it.holder === p.id) || null; }   // M2-ITM-00b (exact name): the item p holds, else null
=======
const ITEM_THROW = { fwd: [[5, -2], [10, -1.5]], up: [[0, -8], [0, -13]], down: [[0, 6], [0, 10]] };   // M2-ITM-00c (exact): [vx, vy] of a soft / hard throw, vx x facing (estimate, GDD deviations)
function throwItem(p, inp) {   // M2-ITM-00c (exact name): the held item leaves as a projectile; smash input = hard; back = turn, then throw forward
  const it = heldItem(p); if (!it) return; const T = ITEM_TYPES[it.type];
  if (!inp.up && !inp.down && inp.move && Math.sign(inp.move) === -p.facing) p.facing = -p.facing;
  const v = ITEM_THROW[inp.up ? 'up' : inp.down ? 'down' : 'fwd'][inp.smashFlick ? 1 : 0];
  items = items.filter(o => o !== it);
  const q = spawnProjectile(p, { x: it.x, y: it.y, vx: v[0] * p.facing, vy: v[1], g: ITEM_GRAV, life: 600, r: T.r, dmg: T.dmg, bkb: T.bkb, kbg: T.kbg, angle: 361, ground: 'stop' }); if (q) q.item = it.type;
}
function heldItem(p) { return items.find(it => it.holder === p.id) || null; }   // M2-ITM-00b (exact name): the item p holds, else null
>>>>>>> REPLACE

<<<<<<< SEARCH
function stepItems() {   // M2-ITM-00a (exact name): the spawn schedule (a pure function of matchFrames and itemRng), then gravity and landing for every free item
  const every = ITEM_FREQ[settings.items] || 0;
=======
function stepItems() {   // M2-ITM-00a (exact name): the spawn schedule (a pure function of matchFrames and itemRng), then gravity and landing for every free item
  projectiles = projectiles.filter(q => { if (!q.item || !q.rest) return true; const it = spawnItem(q.item, q.x, q.y); if (it) it.state = 'ground'; return false; });   // M2-ITM-00c: a thrown item that came to rest is an item again (same update, before the hit pass)
  const every = ITEM_FREQ[settings.items] || 0;
>>>>>>> REPLACE

<<<<<<< SEARCH
  if (inp.attackPressed && p.onGround && !attacking && !p.pending && !p.shielding && p.jumpsquat === 0 && !heldItem(p)) { const it = items.find(o => o.holder < 0 && o.state === 'ground' && Math.abs(o.x - p.x) < ITEM_PICK_R && Math.abs(o.y - (p.y + 40)) < 30); if (it) { it.holder = p.id; it.state = 'held'; it.timer = 0; it.vx = 0; it.vy = 0; return; } }   // M2-ITM-00b: A beside a ground item picks it up instead of attacking
  // Attack / special press: start deciding light vs heavy. Cancels jumpsquat (up-tilt/up-smash/up-B
=======
  if (inp.attackPressed && p.onGround && !attacking && !p.pending && !p.shielding && p.jumpsquat === 0 && !heldItem(p)) { const it = items.find(o => o.holder < 0 && o.state === 'ground' && Math.abs(o.x - p.x) < ITEM_PICK_R && Math.abs(o.y - (p.y + 40)) < 30); if (it) { it.holder = p.id; it.state = 'held'; it.timer = 0; it.vx = 0; it.vy = 0; return; } }   // M2-ITM-00b: A beside a ground item picks it up instead of attacking
  if (inp.attackPressed && !attacking && !p.pending && !p.shielding && p.jumpsquat === 0 && heldItem(p)) { throwItem(p, inp); return; }   // M2-ITM-00c: A while holding an item throws it (ground or air)
  // Attack / special press: start deciding light vs heavy. Cancels jumpsquat (up-tilt/up-smash/up-B
>>>>>>> REPLACE
