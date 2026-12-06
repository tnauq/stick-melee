// Pure-module runner targeting ~20% coverage (M2-ENG-01 next batch)
import * as sim from '../src/sim/index.js';
import { FIGHTERS } from '../src/data/fighters.js';
import { attacks } from '../src/data/attacks.js';

let passes = 0, failures = 0;
function check(name, cond) {
  if (cond) { passes++; console.log('PASS  ' + name); }
  else { failures++; console.log('FAIL  ' + name); }
}

// Integrity (reuse + expand)
check('sim exports >= 15', Object.keys(sim).length >= 15);
check('meleeKB fn', typeof sim.meleeKB === 'function');
check('hitlagFrames fn', typeof sim.hitlagFrames === 'function');
check('deriveState fn', typeof sim.deriveState === 'function');
check('updatePhysics fn', typeof sim.updatePhysics === 'function');
check('checkBlast fn', typeof sim.checkBlast === 'function');
check('startAttack fn', typeof sim.startAttack === 'function');
check('actionable fn', typeof sim.actionable === 'function');

// meleeKB exact-ish
const kb0 = sim.meleeKB(0, 10, 20, 100, 100);
check('meleeKB(0,10,20,100,100) > 0', kb0 > 0);
check('meleeKB scales with pct', sim.meleeKB(50, 10, 20, 100, 100) > kb0);
check('meleeKB scales with dmg', sim.meleeKB(10, 20, 20, 100, 100) > sim.meleeKB(10, 10, 20, 100, 100));
check('meleeKB higher weight lower kb', sim.meleeKB(50, 10, 20, 100, 125) < sim.meleeKB(50, 10, 20, 100, 80));

// hitlagFrames
check('hitlagFrames(1) >= 3', sim.hitlagFrames(1) >= 3);
check('hitlagFrames(10) > hitlag(1)', sim.hitlagFrames(10) > sim.hitlagFrames(1));
check('hitlag electric higher', sim.hitlagFrames(10, true) > sim.hitlagFrames(10));
check('hitlag cc lower', sim.hitlagFrames(10, false, true) < sim.hitlagFrames(10));
check('hitlag cap <=20', sim.hitlagFrames(100) <= 20);

// deriveState from core
const base = { stocks: 4, hitstop: 0, action: null, ledge: false, tumble: false, hitstun: 0, attackFrame: 0, jumpsquat: 0, helpless: false, onGround: true, shielding: false, crouching: false, running: false, dashT: 0, vx: 0 };
check('deriveState idle', sim.deriveState({...base}) === 'idle');
check('deriveState air', sim.deriveState({...base, onGround: false}) === 'air');
check('deriveState hitstun', sim.deriveState({...base, hitstun: 5}) === 'hitstun');
check('deriveState attack', sim.deriveState({...base, attackFrame: 3}) === 'attack');
check('deriveState crouch', sim.deriveState({...base, crouching: true}) === 'crouch');
check('deriveState run', sim.deriveState({...base, running: true}) === 'run');
check('deriveState out', sim.deriveState({...base, stocks: 0}) === 'out');
check('deriveState hitlag', sim.deriveState({...base, hitstop: 2}) === 'hitlag');

// updatePhysics
const phys = { onGround: false, vy: 0 };
sim.updatePhysics(phys, 0.5, 10);
check('updatePhysics applies gravity', phys.vy === 0.5);
sim.updatePhysics(phys, 0.5, 0.6);
check('updatePhysics caps maxFall', phys.vy <= 0.6);

// checkBlast
const blast = { left: 0, right: 1000, top: 0, bottom: 600 };
const blp = { x: 500, y: 300, stocks: 3, hp: 50 };
check('checkBlast inside false', sim.checkBlast({...blp}, blast) === false);
check('checkBlast left true', sim.checkBlast({...blp, x: -10}, blast) === true);
check('checkBlast right true', sim.checkBlast({...blp, x: 1010}, blast) === true);
check('checkBlast top true', sim.checkBlast({...blp, y: -10}, blast) === true);
check('checkBlast bottom true', sim.checkBlast({...blp, y: 610}, blast) === true);

// startAttack side effects
const att = { attackType: null, attackFrame: 0, hitThisMove: true, heavy: false };
sim.startAttack(att, 'jab', true, 1.2);
check('startAttack sets type', att.attackType === 'jab');
check('startAttack resets frame', att.attackFrame === 0);
check('startAttack clears hitThisMove', att.hitThisMove === false);
check('startAttack sets heavy', att.heavy === true);

// Data more
check('attacks has ftilt', !!attacks.ftilt);
check('FIGHTERS has 3+', Object.keys(FIGHTERS).length >= 3);

console.log(`\nPure-20pct checks: ${passes} pass, ${failures} fail`);
process.exit(failures ? 1 : 0);
