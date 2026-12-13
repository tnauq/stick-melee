ITEM: M1-ENG-02e
CHANGELOG:
- Add endHitstun(p) and LAND_CANCEL_SPEED; fast non-tumble landings end hitstun and allow landing action; slow ones carry hitstun with no landing action; kbSpeed recorded in was before landing.
- TODO: M1-ENG-02e: fast landing ends non-tumble hitstun into 4-frame landing; slow landing carries hitstun with no landing action; fuzz 0 hitstun under landing
- Deviation: none
<<<<<<< SEARCH
function onLand(p, was) {
  p.djRise = false;
=======
const LAND_CANCEL_SPEED = 2.63;   // M1-ENG-02e (exact): Melee launch speed 0.5 x 5.26 (SmashWiki "Hitstun")
function endHitstun(p) { p.hitstun = 0; p.tumble = false; }   // M1-ENG-02e: the hit family's exit (exact name)
function onLand(p, was) {
  p.djRise = false;
>>>>>>> REPLACE
<<<<<<< SEARCH
  if (p.attackFrame > 0 && p.attackAir && AIR_LANDING_LAG[p.attackType] !== undefined) {
    const acEarly = AC_EARLY[p.attackType], acLate = atkData(p).autocancel;   // M1-ATK-04: autocancel windows (aerials only)
=======
  if (p.hitstun > 0 && was.kbSpeed > LAND_CANCEL_SPEED) endHitstun(p);   // M1-ENG-02e: a fast landing ends a non-tumble hitstun (Melee); slower, it carries over
  if (p.attackFrame > 0 && p.attackAir && AIR_LANDING_LAG[p.attackType] !== undefined) {
    const acEarly = AC_EARLY[p.attackType], acLate = atkData(p).autocancel;   // M1-ATK-04: autocancel windows (aerials only)
>>>>>>> REPLACE
<<<<<<< SEARCH
  if (!p.action && p.attackFrame === 0) startAction(p, 'landing', { dur: 4 });
  emit('sfx', 'land');
=======
  if (!p.action && p.attackFrame === 0 && p.hitstun === 0) startAction(p, 'landing', { dur: 4 });   // M1-ENG-02e: no landing action under a carried-over hitstun
  emit('sfx', 'land');
>>>>>>> REPLACE
<<<<<<< SEARCH
    const was = { ground: p.onGround, tumble: p.tumble, helpless: p.helpless, airdodge: !!(p.action && p.action.type === 'airdodge') };
    p.onGround = false;
=======
    const was = { ground: p.onGround, tumble: p.tumble, helpless: p.helpless, airdodge: !!(p.action && p.action.type === 'airdodge'), kbSpeed: Math.hypot(p.kbVx || 0, p.kbVy || 0) };   // M1-ENG-02e: launch speed before the landing zeroes kbVy
    p.onGround = false;
>>>>>>> REPLACE
