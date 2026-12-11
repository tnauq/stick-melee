ITEM: M1-ATK-09a
CHANGELOG:
- Added rebound action (dur 12) to ACTIONS for clank recoil.
- Added rebound pose case in actionPose (knocked back arms/stance).
- TODO: M1-ATK-09a: the rebound action has its own pose
- Deviation: none
<<<<<<< SEARCH
  knockdown:   { dur: 180 },   // M1-DEF-06c: lie until an input, auto getup after 180 (estimate, GDD deviations)
=======
  knockdown:   { dur: 180 },   // M1-DEF-06c: lie until an input, auto getup after 180 (estimate, GDD deviations)
  rebound:     { dur: 12 },                // M1-ATK-09: clank recoil; startAction passes dur = ceil(0.559 x (own damage + 10)) (SmashWiki "Rebound")
>>>>>>> REPLACE
<<<<<<< SEARCH
    case 'runbrake': return { arms: A(55, 85, 40, 95), stance: { near: 26, far: -12 }, drop: 14, tilt: 28 * p.facing };
=======
    case 'runbrake': return { arms: A(55, 85, 40, 95), stance: { near: 26, far: -12 }, drop: 14, tilt: 28 * p.facing };
    case 'rebound': return { arms: A(150, 170, 135, 175), stance: { near: -6, far: -26 }, drop: 4, tilt: -16 * p.facing };   // M1-ATK-09: knocked back by the clank
>>>>>>> REPLACE
