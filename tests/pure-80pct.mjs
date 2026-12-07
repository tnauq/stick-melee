// Pure-module runner targeting ~80% coverage (M2-ENG-01 next Go)
import * as sim from '../src/sim/index.js';
import { FIGHTERS } from '../src/data/fighters.js';
import { attacks } from '../src/data/attacks.js';

let passes = 0, failures = 0;
function check(name, cond) {
  if (cond) { passes++; console.log('PASS  ' + name); }
  else { failures++; console.log('FAIL  ' + name); }
}

// Integrity
check('exports >= 45', Object.keys(sim).length >= 45);
check('cpuThink fn', typeof sim.cpuThink === 'function');
check('startAction fn', typeof sim.startAction === 'function');

// cpuThink edges
const cpuHigh = { hp: 90, action: null };
sim.cpuThink(cpuHigh, {});
check('cpuThink high hp shield', cpuHigh.action === 'shield');
const cpuLow = { hp: 50, action: null };
sim.cpuThink(cpuLow, {});
check('cpuThink low hp approach', cpuLow.action === 'approach');
const cpuEdge = { hp: 80, action: null };
sim.cpuThink(cpuEdge, {});
check('cpuThink 80 approach', cpuEdge.action === 'approach');

// startAction
const actP = { action: null, actionFrame: 5 };
sim.startAction(actP, 'roll');
check('startAction sets action', actP.action === 'roll');
check('startAction resets frame', actP.actionFrame === 0);

// FIGHTERS actions
check('stick spotdodge dur 27', FIGHTERS.stick.actions.spotdodge.dur === 27);
check('stick spotdodge inv', Array.isArray(FIGHTERS.stick.actions.spotdodge.inv) && FIGHTERS.stick.actions.spotdodge.inv[0] === 2);
check('brick roll dur 34', FIGHTERS.brick.actions.roll.dur === 34);
check('brick spotdodge dur 32', FIGHTERS.brick.actions.spotdodge.dur === 32);

// FIGHTERS moves (brick/zip)
check('brick sspecial dmg 15', FIGHTERS.brick.moves.sspecial.dmg === 15);
check('brick sspecial lean 30', FIGHTERS.brick.moves.sspecial.lean === 30);
check('brick dspecial dmg 13', FIGHTERS.brick.moves.dspecial.dmg === 13);
check('brick fsmash dmg 21', FIGHTERS.brick.moves.fsmash.dmg === 21);
check('zip nspecial dmg 6', FIGHTERS.zip.moves.nspecial.dmg === 6);
check('zip uspecial dmg 5', FIGHTERS.zip.moves.uspecial.dmg === 5);
check('zip usmash dmg 20', FIGHTERS.zip.moves.usmash.dmg === 20);
check('zip usmash angle 80', FIGHTERS.zip.moves.usmash.angle === 80);

// More attacks angles
check('ftilt angle 361', attacks.ftilt.angle === 361);
check('utilt angle 85', attacks.utilt.angle === 85);
check('dtilt angle 20', attacks.dtilt.angle === 20);
check('nair angle 361', attacks.nair.angle === 361);
check('fair angle 45', attacks.fair.angle === 45);
check('bair angle 135', attacks.bair.angle === 135);
check('uair angle 80', attacks.uair.angle === 80);
check('dair angle 270', attacks.dair.angle === 270);
check('fsmash angle 45', attacks.fsmash.angle === 45);
check('usmash angle 80', attacks.usmash.angle === 80);
check('dsmash angle 20', attacks.dsmash.angle === 20);
check('dspecial angle 270', attacks.dspecial.angle === 270);

// More controlPlayer
const cp2 = { vx: 0 };
sim.controlPlayer(cp2, { left: true, right: true });
check('controlPlayer left priority', cp2.vx === -5);

// More simStep
const ps = [{ id: 0 }, { id: 1 }];
const s1 = sim.simStep(ps, [{}, {}], {}, 0);
const s2 = sim.simStep(s1.players, [{}, {}], {}, s1.frame);
check('simStep multi-frame', s2.frame === 2);

// More updatePhysics
const phys2 = { onGround: false, vy: 0 };
sim.updatePhysics(phys2, 0.72, 14.5);
sim.updatePhysics(phys2, 0.72, 14.5);
check('updatePhysics multi gravity', Math.abs(phys2.vy - 1.44) < 0.01);

console.log(`\nPure-80pct checks: ${passes} pass, ${failures} fail`);
process.exit(failures ? 1 : 0);
