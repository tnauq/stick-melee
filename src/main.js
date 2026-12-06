// Stick Melee - ES module entry (larger batch)
import { FIGHTERS } from './data/fighters.js';
import { attacks } from './data/attacks.js';
import { STAGES, STAGE_KEYS } from './data/stages.js';
import { WORLD_W, gravity, walkSpeed, dashSpeed } from './sim/world.js';
import { applyFriction, clampFall } from './sim/physics.js';
import { meleeKB, hitlagFrames, applyHit, clearAttack } from './sim/hit.js';
import { applyWalk, applyDash, moonwalk } from './sim/movement.js';

// Expose for transitional use
Object.assign(window, {
  FIGHTERS, attacks, STAGES, STAGE_KEYS,
  WORLD_W, gravity, walkSpeed, dashSpeed,
  applyFriction, clampFall,
  meleeKB, hitlagFrames, applyHit, clearAttack,
  applyWalk, applyDash, moonwalk
});

console.log('Modules loaded (larger batch):', Object.keys(FIGHTERS).length, 'fighters');

// Future: full sim move
