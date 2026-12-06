// Stick Melee - ES module entry
import { FIGHTERS } from './data/fighters.js';
import { attacks } from './data/attacks.js';

// Expose for transitional use
window.FIGHTERS = FIGHTERS;
window.attacks = attacks;

console.log('Modules loaded:', Object.keys(FIGHTERS).length, 'fighters,', Object.keys(attacks).length, 'attacks');

// Future: move sim, render, etc. here
