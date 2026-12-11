ITEM: M1-EDGE-21
CHANGELOG:
- Added GROUND_ONLY_ACTIONS set for actions that end when leaving the ground
- Updated simStep leave-ground check to clear any GROUND_ONLY_ACTIONS
- TODO: section 199's two M1-EDGE-21 TODO lines pass (no action 3 updates after leaving ground, not helpless, air jump kept; level-2 CPU too)
- Deviation: none
<<<<<<< SEARCH
const ROLL_DIST = 74;
=======
const GROUND_ONLY_ACTIONS = new Set(['landing', 'shieldrelease', 'knockdown', 'getup', 'getupattack', 'jabreset', 'tech', 'techroll', 'roll', 'spotdodge']);   // M1-EDGE-21: these end when the player leaves the ground (owner decision 32d)
const ROLL_DIST = 74;
>>>>>>> REPLACE
<<<<<<< SEARCH
      if (p.action && (p.action.type === 'landing' || p.action.type === 'shieldrelease')) p.action = null;
=======
      if (p.action && GROUND_ONLY_ACTIONS.has(p.action.type)) p.action = null;   // M1-EDGE-21: sliding off the edge = normal fall (Melee edge cancel)
>>>>>>> REPLACE
