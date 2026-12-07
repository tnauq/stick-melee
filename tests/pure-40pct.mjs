// Pure-module runner targeting ~40% coverage (M2-ENG-01 next Go)
import * as sim from '../src/sim/index.js';
import { FIGHTERS } from '../src/data/fighters.js';
import { attacks } from '../src/data/attacks.js';

let passes = 0, failures = 0;
function check(name, cond) {
  if (cond) { passes++; console.log('PASS  ' + name); }
  else { failures++; console.log('FAIL  ' + name); }
}

// Integrity
check('exports >= 25', Object.keys(sim).length >= 25);
check('applyFriction fn', typeof sim.applyFriction === 'function');
check('clampFall fn', typeof sim.clampFall === 'function');

// Full attacks frame data
check('jab startup 2', attacks.jab.startup === 2);
check('jab active 2', attacks.jab.active === 2);
check('jab dmg 5', attacks.jab.dmg === 5);
check('jab angle 361', attacks.jab.angle === 361);
check('ftilt startup 4', attacks.ftilt.startup === 4);
check('nair autocancel 10', attacks.nair.autocancel === 10);
check('dair angle 270', attacks.dair.angle === 270);
check('fsmash dmg 18', attacks.fsmash.dmg === 18);
check('usmash angle 80', attacks.usmash.angle === 80);
check('dspecial angle 270', attacks.dspecial.angle === 270);
check('fair kbg 90', attacks.fair.kbg === 90);
check('bair startup 6', attacks.bair.startup === 6);

// Physics helpers
const fricP = { vx: 10 };
sim.applyFriction(fricP, true);
check('applyFriction ground reduces vx', fricP.vx < 10);
check('applyFriction ground ~0.78', Math.abs(fricP.vx - 7.8) < 0.1);
const fricA = { vx: 10 };
sim.applyFriction(fricA, false);
check('applyFriction air less reduction', fricA.vx > fricP.vx);

const fallP = { vy: 20, fastFalling: false };
sim.clampFall(fallP, 14.5, 18);
check('clampFall caps maxFall', fallP.vy === 14.5);
const ffP = { vy: 20, fastFalling: true };
sim.clampFall(ffP, 14.5, 18);
check('clampFall caps fastFall', ffP.vy === 18);

// More fighter properties
check('stick jumpsquat 4', FIGHTERS.stick.jumpsquat === 4);
check('brick jumpsquat 6', FIGHTERS.brick.jumpsquat === 6);
check('zip jumpsquat 3', FIGHTERS.zip.jumpsquat === 3);
check('stick wallJump true', FIGHTERS.stick.wallJump === true);
check('brick wallJump false', FIGHTERS.brick.wallJump === false);
check('stick airJumps 1', FIGHTERS.stick.airJumps === 1);
check('stick full hop -17.2', FIGHTERS.stick.full === -17.2);
check('zip short hop -12.2', FIGHTERS.zip.short === -12.2);

// More applyHit / KB consistency
const v2 = { hp: 0, s: { weight: 100 }, lastKB: 0 };
sim.applyHit({}, v2, 5, 10, 45, 100);
check('applyHit zero start hp=5', v2.hp === 5);
check('applyHit lastKB matches formula', Math.abs(v2.lastKB - sim.meleeKB(5, 5, 10, 100, 100)) < 0.1);

// More actionable / state edges
const act2 = { hitstop: 0, hitstun: 0, shieldStun: 0, action: null, attackFrame: 0, pending: false, jumpsquat: 0, ledge: false, helpless: false };
check('actionable false shieldStun', sim.actionable({...act2, shieldStun: 1}) === false);
check('actionable false pending', sim.actionable({...act2, pending: true}) === false);
check('actionable false jumpsquat', sim.actionable({...act2, jumpsquat: 1}) === false);
check('actionable false ledge', sim.actionable({...act2, ledge: true}) === false);
check('actionable false helpless', sim.actionable({...act2, helpless: true}) === false);

// getPlatforms more properties
const plats = sim.getPlatforms('battlefield', 1280, 720, 10);
check('getPlatforms has soft platforms', plats.some(p => p.soft));
check('getPlatforms main w > 0', plats.find(p => p.main).w > 0);

console.log(`\nPure-40pct checks: ${passes} pass, ${failures} fail`);
process.exit(failures ? 1 : 0);
