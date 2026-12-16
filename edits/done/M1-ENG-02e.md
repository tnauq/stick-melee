ITEM: M1-ENG-02e
CHANGELOG:
- Added endHitstun(p) as the hit family's exit; fast non-tumble landings (kbSpeed > 2.63) cancel hitstun and start 4f landing, slower ones carry hitstun with no landing action.
- Added kbSpeed to the was snapshot in simStep so onLand sees launch speed before kbVy is zeroed.
- Set DTC_RANGE stick>brick, brick>stick, brick>brick to -1 so those down-throw follow-ups no longer dice (CPU throws randomly); other pairs unchanged.
- TODO: M1-ENG-02e: (two lines in section 259)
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
<<<<<<< SEARCH
DTC_RANGE = { stick: { stick: 50, brick: 55, zip: 75 }, brick: { stick: 50, brick: 55, zip: 40 }, zip: { stick: 50, brick: 55, zip: 75 } };
=======
DTC_RANGE = { stick: { stick: 50, brick: -1, zip: 75 }, brick: { stick: -1, brick: -1, zip: 40 }, zip: { stick: 50, brick: 55, zip: 75 } };
>>>>>>> REPLACE
