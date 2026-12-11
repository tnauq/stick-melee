ITEM: M1-DEF-02a
CHANGELOG:
- added shieldPoked so a hitbox that misses the bubble hits the body (shield poke); full shield still blocks
- TODO: M1-DEF-02a: shield poke ... ; M1-DEF-02 (guard) full shield blocks
- Deviation: none
<<<<<<< SEARCH
function shieldRadius(p) { return 16 + 26 * Math.max(0, p.shieldHP / SHIELD_MAX) * (1 + shieldLight(p)); }   // M1-DEF-01a: light shield up to 2x the HP part (estimate, GDD deviations)
=======
function shieldRadius(p) { return 16 + 26 * Math.max(0, p.shieldHP / SHIELD_MAX) * (1 + shieldLight(p)); }   // M1-DEF-01a: light shield up to 2x the HP part (estimate, GDD deviations)
function shieldCentre(p) { return { x: p.x, y: p.y - 18 + (p.leg ? p.leg.drop : 0) }; }   // M1-DEF-02a: sim bubble centre (where drawStick draws it)
function shieldPoked(v, h) {   // M1-DEF-02a: the connecting hitbox circle misses the bubble = shield poke
  if (!(v.shielding || v.shieldStun > 0) || !h) return false;
  const c = shieldCentre(v);
  return Math.hypot(h.x - c.x, h.y - c.y) > h.r + shieldRadius(v);
}
>>>>>>> REPLACE
<<<<<<< SEARCH
setKB: ah.setKB }
=======
setKB: ah.setKB, poke: shieldPoked(op, activeHitboxes(p)[ci]) }
>>>>>>> REPLACE
<<<<<<< SEARCH
  if (victim.shielding || victim.shieldStun > 0) {
=======
  if ((victim.shielding || victim.shieldStun > 0) && !opts.poke) {   // M1-DEF-02a: a shield poke skips the block and hits normally
>>>>>>> REPLACE
