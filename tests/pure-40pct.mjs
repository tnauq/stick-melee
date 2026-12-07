// Pure-module runner targeting ~40% coverage (M2-ENG-01 next ~10%)
import * as sim from '../src/sim/index.js';
import { FIGHTERS } from '../src/data/fighters.js';
import { attacks } from '../src/data/attacks.js';
import { STAGES } from '../src/data/stages.js';

let passes = 0, failures = 0;
function check(name, cond) {
  if (cond) { passes++; console.log('PASS  ' + name); }
  else { failures++; console.log('FAIL  ' + name); }
}

// Integrity
check('exports >= 45', Object.keys(sim).length >= 45);
check('onLand fn', typeof sim.onLand === 'function');
check('ledgeOptions fn', typeof sim.ledgeOptions === 'function');
check('startMatch fn', typeof sim.startMatch === 'function');
check('respawn fn', typeof sim.respawn === 'function');
check('showOver fn', typeof sim.showOver === 'function');

// onLand side effects
const lander = { onGround: false, jumps: 0, helpless: true };
sim.onLand(lander, true);
check('onLand sets onGround', lander.onGround === true);
check('onLand restores jumps', lander.jumps === 2);
check('onLand clears helpless', lander.helpless === false);

// ledgeOptions
const opts = sim.ledgeOptions({});
check('ledgeOptions getup', opts.getup === true);
check('ledgeOptions roll', opts.roll === true);
check('ledgeOptions attack', opts.attack === true);
check('ledgeOptions jump', opts.jump === true);

// startMatch
const p1 = { id: 0 }, p2 = { id: 1 };
const match = sim.startMatch([p1, p2]);
check('startMatch sets hp 0', p1.hp === 0 && p2.hp === 0);
check('startMatch sets stocks 4', p1.stocks === 4 && p2.stocks === 4);
check('startMatch positions differ', p1.x !== p2.x);
check('startMatch returns playing', match.matchState === 'playing');
check('startMatch frame 0', match.frame === 0);

// respawn
const dead = { hp: 80, x: 0, y: 0, vx: 5, vy: 5 };
sim.respawn(dead);
check('respawn clears hp', dead.hp === 0);
check('respawn sets invincible 120', dead.invincible === 120);
check('respawn resets vel', dead.vx === 0 && dead.vy === 0);
check('respawn sets pos', dead.x === 800 && dead.y === 200);

// showOver
const over = sim.showOver(0);
check('showOver state over', over.matchState === 'over');
check('showOver winner', over.winner === 0);

// More attacks
check('utilt angle 85', attacks.utilt.angle === 85);
check('dtilt angle 20', attacks.dtilt.angle === 20);
check('bair angle 135', attacks.bair.angle === 135);
check('uair angle 80', attacks.uair.angle === 80);
check('dair angle 270', attacks.dair.angle === 270);
check('fsmash dmg 18', attacks.fsmash.dmg === 18);
check('usmash dmg 16', attacks.usmash.dmg === 16);
check('nspecial dmg 7', attacks.nspecial.dmg === 7);
check('sspecial dmg 9', attacks.sspecial.dmg === 9);
check('uspecial dmg 8', attacks.uspecial.dmg === 8);
check('dspecial dmg 10', attacks.dspecial.dmg === 10);
check('jab2 exists', !!attacks.jab2);
check('jab2 dmg 6', attacks.jab2.dmg === 6);

// STAGES
check('battlefield blast', Array.isArray(STAGES.battlefield.blast) && STAGES.battlefield.blast.length === 4);
check('fd blast', Array.isArray(STAGES.fd.blast) && STAGES.fd.blast.length === 4);
check('stages 2', Object.keys(STAGES).length === 2);

// More FIGHTERS
check('stick airJumps 1', FIGHTERS.stick.airJumps === 1);
check('stick short hop', FIGHTERS.stick.short < 0);
check('brick power >1', FIGHTERS.brick.power > 1);
check('zip airMax 6', FIGHTERS.zip.airMax === 6.0);
check('stick line 3.2', FIGHTERS.stick.line === 3.2);

// Physics more
const frAir = { vx: 10 };
sim.applyFriction(frAir, false);
check('applyFriction air slower reduce', frAir.vx > 9);
const frGnd = { vx: 10 };
sim.applyFriction(frGnd, true);
check('applyFriction ground faster reduce', frGnd.vx < frAir.vx);

// More deriveState
const base = { stocks: 4, hitstop: 0, action: null, ledge: false, tumble: false, hitstun: 0, attackFrame: 0, jumpsquat: 0, helpless: false, onGround: true, shielding: false, crouching: false, running: false, dashT: 0, vx: 0 };
check('deriveState out stocks0', sim.deriveState({...base, stocks: 0}) === 'out');

// hitlag more
check('hitlag 0 is 3', sim.hitlagFrames(0) === 3);
check('hitlag 3 is 4', sim.hitlagFrames(3) === 4);
check('hitlag electric cap', sim.hitlagFrames(30, true) <= 20);

console.log(`\nPure-40pct checks: ${passes} pass, ${failures} fail`);
process.exit(failures ? 1 : 0);
