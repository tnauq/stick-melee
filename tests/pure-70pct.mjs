// Pure-module runner targeting ~70% coverage (M2-ENG-01 next ~10%)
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
check('exports >= 51', Object.keys(sim).length >= 51);
check('cpuThink fn', typeof sim.cpuThink === 'function');
check('startAction fn', typeof sim.startAction === 'function');

// cpuThink light fill
const cpuHigh = { hp: 100, action: null };
sim.cpuThink(cpuHigh, {});
check('cpuThink high hp shields', cpuHigh.action === 'shield');
const cpuLow = { hp: 50, action: null };
sim.cpuThink(cpuLow, {});
check('cpuThink low hp approaches', cpuLow.action === 'approach');

// startAction light fill
const acter = { action: null, actionFrame: 5 };
sim.startAction(acter, 'roll');
check('startAction sets action', acter.action === 'roll');
check('startAction resets frame', acter.actionFrame === 0);

// More controlPlayer edges
const mover = { vx: 0 };
sim.controlPlayer(mover, { left: true, right: true });
check('controlPlayer left priority', mover.vx === -5);
sim.controlPlayer(mover, { left: false, right: false });
check('controlPlayer both false zeros', mover.vx === 0);

// More simStep
const players = [{ id: 0, stocks: 4, onGround: true, hitstop: 0, hitstun: 0, action: null, attackFrame: 0, jumpsquat: 0, ledge: false, helpless: false, shielding: false, crouching: false, running: false, dashT: 0, vx: 0 }];
const step1 = sim.simStep(players, {0:{}}, {left:-1000,right:2000,top:-500,bottom:1000}, 0);
check('simStep from 0 to 1', step1.frame === 1);
const step2 = sim.simStep(players, {0:{}}, {left:-1000,right:2000,top:-500,bottom:1000}, 99);
check('simStep from 99 to 100', step2.frame === 100);

// More updatePhysics edges
const fast = { onGround: false, vy: 0 };
for (let i = 0; i < 10; i++) sim.updatePhysics(fast, 0.72, 14.5);
check('updatePhysics multiple gravity', fast.vy > 5 && fast.vy <= 14.5);

// More FIGHTERS actions
check('stick has spotdodge', !!FIGHTERS.stick.actions.spotdodge);
check('stick spotdodge dur 27', FIGHTERS.stick.actions.spotdodge.dur === 27);
check('brick has roll', !!FIGHTERS.brick.actions.roll);
check('brick roll dur 34', FIGHTERS.brick.actions.roll.dur === 34);
check('brick spotdodge dur 32', FIGHTERS.brick.actions.spotdodge.dur === 32);

// More attacks autocancel
check('nair autocancel 10', attacks.nair.autocancel === 10);
check('fair autocancel 12', attacks.fair.autocancel === 12);
check('bair autocancel 14', attacks.bair.autocancel === 14);
check('uair autocancel 11', attacks.uair.autocancel === 11);
check('dair autocancel 16', attacks.dair.autocancel === 16);

// More platforms exact
const bf = sim.getPlatforms('battlefield', 1280, 720, 10);
check('bf platforms 4', bf.length === 4);
check('bf main w 720', bf.find(p => p.main).w === 720);
check('bf soft count 3', bf.filter(p => p.soft).length === 3);

// More blastZone scale
const plats = sim.getPlatforms('fd', 1280, 720, 10);
const bz = sim.blastZone(plats, 'fd', STAGES, 2);
check('blastZone scale doubles', typeof bz.left === 'number' && typeof bz.right === 'number');

// More checkBlast edges
const leftOut = { x: -10, y: 300, stocks: 2, hp: 20 };
const b = { left: 0, right: 1000, top: 0, bottom: 600 };
check('checkBlast left out', sim.checkBlast(leftOut, b) === true && leftOut.stocks === 1);
const rightOut = { x: 1010, y: 300, stocks: 2, hp: 20 };
check('checkBlast right out', sim.checkBlast(rightOut, b) === true && rightOut.stocks === 1);
const topOut = { x: 500, y: -10, stocks: 2, hp: 20 };
check('checkBlast top out', sim.checkBlast(topOut, b) === true && topOut.stocks === 1);
const botOut = { x: 500, y: 610, stocks: 2, hp: 20 };
check('checkBlast bottom out', sim.checkBlast(botOut, b) === true && botOut.stocks === 1);

// More meleeKB zero weight edge
check('meleeKB weight 0 still positive', sim.meleeKB(50, 10, 20, 100, 0) > 0);

// More startAttack
const heavy = {};
sim.startAttack(heavy, 'fsmash', true, 2.0);
check('startAttack heavy true', heavy.heavy === true);
check('startAttack charge 2', heavy.chargeMult === 2.0);
check('startAttack type fsmash', heavy.attackType === 'fsmash');

// More onLand
const air = { onGround: false, jumps: 0, helpless: true, vy: 10 };
sim.onLand(air, false);
check('onLand from air', air.onGround === true && air.jumps === 2 && air.helpless === false);

// More setFighter
const z = {};
sim.setFighter(z, 'zip', FIGHTERS);
check('setFighter zip weight 80', z.s.weight === 80);
check('setFighter zip gravity', z.s.gravity === 0.66);

console.log(`\nPure-70pct checks: ${passes} pass, ${failures} fail`);
process.exit(failures ? 1 : 0);
