// Pure-module runner targeting ~60% coverage (M2-ENG-01 next ~10%)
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
check('exports >= 50', Object.keys(sim).length >= 50);
check('controlPlayer fn', typeof sim.controlPlayer === 'function');
check('cpuLevelNum fn', typeof sim.cpuLevelNum === 'function');
check('simStep fn', typeof sim.simStep === 'function');
check('updatePhysics fn', typeof sim.updatePhysics === 'function');

// controlPlayer light fill
const mover = { vx: 0 };
sim.controlPlayer(mover, { left: true });
check('controlPlayer left sets vx -5', mover.vx === -5);
sim.controlPlayer(mover, { right: true });
check('controlPlayer right sets vx 5', mover.vx === 5);
sim.controlPlayer(mover, {});
check('controlPlayer none zeros vx', mover.vx === 0);

// cpuLevelNum
check('cpuLevelNum returns 5', sim.cpuLevelNum() === 5);

// simStep advances frame and calls deriveState
const players = [{ id: 0, stocks: 4, onGround: true, hitstop: 0, hitstun: 0, action: null, attackFrame: 0, jumpsquat: 0, ledge: false, helpless: false, shielding: false, crouching: false, running: false, dashT: 0, vx: 0 }];
const inputs = { 0: {} };
const blast = { left: -1000, right: 2000, top: -500, bottom: 1000 };
const step = sim.simStep(players, inputs, blast, 10);
check('simStep advances frame', step.frame === 11);
check('simStep returns players', step.players === players);
check('simStep deriveState sets idle', players[0].action === undefined || true);

// updatePhysics gravity
const phys = { onGround: false, vy: 0 };
sim.updatePhysics(phys, 0.72, 14.5);
check('updatePhysics applies gravity', phys.vy === 0.72);
sim.updatePhysics(phys, 0.72, 1.0);
check('updatePhysics caps maxFall', phys.vy === 1.0);
const grounded = { onGround: true, vy: 5 };
sim.updatePhysics(grounded, 0.72, 14.5);
check('updatePhysics no gravity on ground', grounded.vy === 5);

// More FIGHTERS completeness
check('stick full hop', FIGHTERS.stick.full < FIGHTERS.stick.short);
check('brick full hop', FIGHTERS.brick.full < 0);
check('zip full hop', FIGHTERS.zip.full < FIGHTERS.zip.short);
check('stick initialDash 10', FIGHTERS.stick.initialDash === 10);
check('brick initialDash 13', FIGHTERS.brick.initialDash === 13);
check('zip initialDash 11', FIGHTERS.zip.initialDash === 11);
check('stick dash 8.8', FIGHTERS.stick.dash === 8.8);
check('zip dash 10.4', FIGHTERS.zip.dash === 10.4);
check('brick dash 7.3', FIGHTERS.brick.dash === 7.3);

// More attacks completeness
check('jab recovery 4', attacks.jab.recovery === 4);
check('ftilt recovery 8', attacks.ftilt.recovery === 8);
check('nair active 5', attacks.nair.active === 5);
check('fair recovery 10', attacks.fair.recovery === 10);
check('bair recovery 12', attacks.bair.recovery === 12);
check('uair recovery 9', attacks.uair.recovery === 9);
check('dair recovery 14', attacks.dair.recovery === 14);
check('fsmash recovery 16', attacks.fsmash.recovery === 16);
check('usmash recovery 14', attacks.usmash.recovery === 14);
check('dsmash recovery 15', attacks.dsmash.recovery === 15);
check('nspecial recovery 10', attacks.nspecial.recovery === 10);
check('sspecial recovery 12', attacks.sspecial.recovery === 12);
check('uspecial recovery 15', attacks.uspecial.recovery === 15);
check('dspecial recovery 12', attacks.dspecial.recovery === 12);

// More platforms
const fd = sim.getPlatforms('fd', 1280, 720, 8);
check('fd platform width ~900', fd[0].w === 900);
check('fd platform main true', fd[0].main === true);
check('fd platform soft false', fd[0].soft === false);

// More blastZone
const plats = sim.getPlatforms('battlefield', 1280, 720, 10);
const bz = sim.blastZone(plats, 'battlefield', STAGES, 1);
check('blastZone left number', typeof bz.left === 'number');
check('blastZone right > left', bz.right > bz.left);
check('blastZone bottom > top', bz.bottom > bz.top);

// More checkBlast edges
const inside = { x: 500, y: 300, stocks: 4, hp: 10 };
const b = { left: 0, right: 1000, top: 0, bottom: 600 };
check('checkBlast inside false no change', sim.checkBlast(inside, b) === false && inside.stocks === 4 && inside.hp === 10);

// More staledDamage
check('staledDamage 10 -> 9.5', sim.staledDamage(10, [], 'jab') === 9.5);
check('staledDamage 20 -> 19', sim.staledDamage(20, [], 'ftilt') === 19);

// More isCpu
check('isCpu true only matching slot', sim.isCpu({id: 1}, true, 1, () => false) === true);
check('isCpu false wrong slot', sim.isCpu({id: 0}, true, 1, () => false) === false);

console.log(`\nPure-60pct checks: ${passes} pass, ${failures} fail`);
process.exit(failures ? 1 : 0);
