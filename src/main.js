// Stick Melee - ES module entry
import { FIGHTERS } from './data/fighters.js';
import { attacks } from './data/attacks.js';
import { STAGES, STAGE_KEYS } from './data/stages.js';
import { WORLD_W, gravity } from './sim/world.js';
import { applyFriction } from './sim/physics.js';

// Expose for transitional use
window.FIGHTERS = FIGHTERS;
window.attacks = attacks;
window.STAGES = STAGES;
window.WORLD_W = WORLD_W;
window.gravity = gravity;
window.applyFriction = applyFriction;

console.log('Modules loaded:', Object.keys(FIGHTERS).length, 'fighters,', STAGE_KEYS.length, 'stages');

// Future: move more sim, render, etc. here
