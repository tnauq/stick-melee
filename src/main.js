// Stick Melee modular entry point
import { FIGHTERS, FIGHTER_KEYS } from './data/fighters.js';
import { attacks } from './data/attacks.js';
import { STAGES, STAGE_KEYS } from './data/stages.js';
import * as hit from './sim/hit.js';
import * as movement from './sim/movement.js';
import * as input from './sim/input.js';
import { render } from './render/draw.js';
import { pollPadButtons, sampleP1Input } from './input/pad.js';
import { refreshMenu, startMatch } from './ui/menu.js';

window.FIGHTERS = FIGHTERS;
window.attacks = attacks;
window.STAGES = STAGES;

console.log('Stick Melee full modular load complete');

// Init game once DOM ready
document.addEventListener('DOMContentLoaded', () => {
  console.log('DOM ready, modular Stick Melee starting');
  // call full init here when complete
});
