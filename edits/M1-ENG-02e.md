ITEM: M1-ENG-02e
CHANGELOG:
- landing ends a non-tumble hitstun above LAND_CANCEL_SPEED 2.63 (Melee 0.5); slower carries over; endHitstun exit
- TODO: M1-ENG-02e: fast landing: hitstun 0 and a 4-frame landing on the landing update, actionable within 6 updates; slow landing: hitstun > 0, no landing action; fuzz 0
- Deviation: none
<<<<<<< SEARCH
function onLand(p, was) {
=======
const LAND_CANCEL_SPEED = 2.63;   // M1-ENG-02e (exact): Melee launch speed 0.5 x 5.26 (SmashWiki "Hitstun")
function endHitstun(p) { p.hitstun = 0; p.tumble = false; }   // M1-ENG-02e: the hit family's exit (exact name)
function onLand(p, was) {
>>>>>>> REPLACE
<<<<<<< SEARCH
  if (p.attackFrame > 0 && p.attackAir && AIR_LANDING_LAG[p.attackType] !== undefined) {
=======
  if (p.hitstun > 0 && was.kbSpeed > LAND_CANCEL_SPEED) endHitstun(p);   // M1-ENG-02e: a fast landing ends a non-tumble hitstun (Melee); slower, it carries over
  if (p.attackFrame > 0 && p.attackAir && AIR_LANDING_LAG[p.attackType] !== undefined) {
>>>>>>> REPLACE
<<<<<<< SEARCH
  if (!p.action && p.attackFrame === 0) startAction(p, 'landing', { dur: 4 });
=======
  if (!p.action && p.attackFrame === 0 && p.hitstun === 0) startAction(p, 'landing', { dur: 4 });   // M1-ENG-02e: no landing action under a carried-over hitstun
>>>>>>> REPLACE
<<<<<<< SEARCH
airdodge: !!(p.action && p.action.type === 'airdodge') };
=======
airdodge: !!(p.action && p.action.type === 'airdodge'), kbSpeed: Math.hypot(p.kbVx || 0, p.kbVy || 0) };   // M1-ENG-02e: launch speed before the landing zeroes kbVy
>>>>>>> REPLACE
