ITEM: M2-ITM-00d
CHANGELOG:
- Added ITEM_CATCH_R = 40 and A-press catch for another player's thrown item projectile
- TODO: M2-ITM-00d: catch another player's thrown item with A
- Deviation: none
<<<<<<< SEARCH
const ITEM_TYPES = { capsule: { r: 9, dmg: 6, bkb: 20, kbg: 60 } };   // M2-ITM-00a (exact name): the first item type (thrown hit; estimate); M2-ITM-02..17 add the rest
const ITEM_PICK_R = 36;   // M2-ITM-00b (exact): pickup reach from the feet (estimate)
const ITEM_THROW = { fwd: [[5, -2], [10, -1.5]], up: [[0, -8], [0, -13]], down: [[0, 6], [0, 10]] };   // M2-ITM-00c (exact): [vx, vy] of a soft / hard throw, vx x facing (estimate, GDD deviations)
=======
const ITEM_TYPES = { capsule: { r: 9, dmg: 6, bkb: 20, kbg: 60 } };   // M2-ITM-00a (exact name): the first item type (thrown hit; estimate); M2-ITM-02..17 add the rest
const ITEM_CATCH_R = 40;   // M2-ITM-00d (exact): catch reach around (x, y - 10) (estimate)
const ITEM_PICK_R = 36;   // M2-ITM-00b (exact): pickup reach from the feet (estimate)
const ITEM_THROW = { fwd: [[5, -2], [10, -1.5]], up: [[0, -8], [0, -13]], down: [[0, 6], [0, 10]] };   // M2-ITM-00c (exact): [vx, vy] of a soft / hard throw, vx x facing (estimate, GDD deviations)
>>>>>>> REPLACE
<<<<<<< SEARCH
  if (inp.attackPressed && !attacking && !p.pending && !p.shielding && p.jumpsquat === 0 && heldItem(p)) { throwItem(p, inp); return; }   // M2-ITM-00c: A while holding an item throws it (ground or air)
  // Attack / special press: start deciding light vs heavy. Cancels jumpsquat (up-tilt/up-smash/up-B
  // out of tap-jump) and refunds an air jump done in the last DJ_CANCEL frames (tap-jump up-air).
=======
  if (inp.attackPressed && !attacking && !p.pending && !p.shielding && p.jumpsquat === 0 && heldItem(p)) { throwItem(p, inp); return; }   // M2-ITM-00c: A while holding an item throws it (ground or air)
  if (inp.attackPressed && !attacking && !p.pending && !p.shielding && p.jumpsquat === 0 && !heldItem(p)) { const q = projectiles.find(o => o.item && o.owner !== p.id && Math.hypot(o.x - p.x, o.y - (p.y - 10)) < ITEM_CATCH_R); if (q) { projectiles = projectiles.filter(o => o !== q); const it = spawnItem(q.item, p.x, p.y); if (it) { it.holder = p.id; it.state = 'held'; } return; } }   // M2-ITM-00d: A catches another player's thrown item
  // Attack / special press: start deciding light vs heavy. Cancels jumpsquat (up-tilt/up-smash/up-B
  // out of tap-jump) and refunds an air jump done in the last DJ_CANCEL frames (tap-jump up-air).
>>>>>>> REPLACE
