ITEM: M2-ITM-00b
CHANGELOG:
- Added ITEM_PICK_R=36 and heldItem() helper for pickup reach and held item lookup.
- Held items now track their holder's position in stepItems (in front, y-4).
- Grounded A press near a ground item (within ITEM_PICK_R, y check) picks it up instead of attacking (return early).
- KO filters out the held item so it is lost.
- TODO: M2-ITM-00b: TODO line passes (section 316); section 313 keeps passing.
- Deviation: none
<<<<<<< SEARCH
const ITEM_MAX = 4, ITEM_GRAV = 0.35, ITEM_FALL = 7;   // M2-ITM-00a (exact): items out at once; gravity and fall speed of a free item (estimate)
let items = [], itemRng = mulberry32(3);   // M2-ITM-00a (exact names): live items (sim state); their own seeded stream, reset by restartMatch
=======
const ITEM_PICK_R = 36;   // M2-ITM-00b (exact): pickup reach from the feet (estimate)
function heldItem(p) { return items.find(it => it.holder === p.id) || null; }   // M2-ITM-00b (exact name): the item p holds, else null
const ITEM_MAX = 4, ITEM_GRAV = 0.35, ITEM_FALL = 7;   // M2-ITM-00a (exact): items out at once; gravity and fall speed of a free item (estimate)
let items = [], itemRng = mulberry32(3);   // M2-ITM-00a (exact names): live items (sim state); their own seeded stream, reset by restartMatch
>>>>>>> REPLACE
<<<<<<< SEARCH
    if (it.holder >= 0) return true;   // a held item (M2-ITM-00b)
=======
    if (it.holder >= 0) { const h = players[it.holder]; it.x = h.x + h.facing * 14; it.y = h.y - 4; return true; }   // M2-ITM-00b: a held item sits in front of its holder
>>>>>>> REPLACE
<<<<<<< SEARCH
  // Attack / special press: start deciding light vs heavy. Cancels jumpsquat (up-tilt/up-smash/up-B
  // out of tap-jump) and refunds an air jump done in the last DJ_CANCEL frames (tap-jump up-air).
=======
  if (inp.attackPressed && p.onGround && !attacking && !p.pending && !p.shielding && p.jumpsquat === 0 && !heldItem(p)) { const it = items.find(o => o.holder < 0 && o.state === 'ground' && Math.abs(o.x - p.x) < ITEM_PICK_R && Math.abs(o.y - (p.y + 40)) < 30); if (it) { it.holder = p.id; it.state = 'held'; it.timer = 0; it.vx = 0; it.vy = 0; return; } }   // M2-ITM-00b: A beside a ground item picks it up instead of attacking
  // Attack / special press: start deciding light vs heavy. Cancels jumpsquat (up-tilt/up-smash/up-B
  // out of tap-jump) and refunds an air jump done in the last DJ_CANCEL frames (tap-jump up-air).
>>>>>>> REPLACE
<<<<<<< SEARCH
      koEffects(p);
=======
      koEffects(p); items = items.filter(it => it.holder !== p.id);   // M2-ITM-00b: a KO loses the held item
>>>>>>> REPLACE
