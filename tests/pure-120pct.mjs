// Pure-module runner targeting ~120% coverage (M2-ENG-01 next ~10%)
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

// applyHit now sets vx from angle
const vic = { hp: 0, s: { weight: 100 }, lastKB: 0, hitstop: 0, hitstun: 0, vx: 0 };
sim.applyHit({}, vic, 10, 20, 0, 100);
check('applyHit sets vx positive for angle 0', vic.vx > 0);
const vic180 = { hp: 0, s: { weight: 100 }, lastKB: 0, hitstop: 0, hitstun: 0, vx: 0 };
sim.applyHit({}, vic180, 10, 20, 180, 100);
check('applyHit sets vx negative for angle 180', vic180.vx < 0);

// More cpuThink edges
const cpuMid = { hp: 80, action: null };
sim.cpuThink(cpuMid, {});
check('cpuThink 80 approaches', cpuMid.action === 'approach');
const cpuHigh2 = { hp: 81, action: null };
sim.cpuThink(cpuHigh2, {});
check('cpuThink 81 shields', cpuHigh2.action === 'shield');

// More startAction
const act = { action: null, actionFrame: 10 };
sim.startAction(act, 'spotdodge');
check('startAction spotdodge', act.action === 'spotdodge');
check('startAction frame 0', act.actionFrame === 0);

// More attacks angle
check('jab angle 361', attacks.jab.angle === 361);
check('jab2 angle 361', attacks.jab2.angle === 361);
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

// More FIGHTERS jumpsquat
check('stick jumpsquat 4', FIGHTERS.stick.jumpsquat === 4);
check('brick jumpsquat 6', FIGHTERS.brick.jumpsquat === 6);
check('zip jumpsquat 3', FIGHTERS.zip.jumpsquat === 3);
check('stick wallJump true', FIGHTERS.stick.wallJump === true);
check('brick wallJump false', FIGHTERS.brick.wallJump === false);
check('zip wallJump true', FIGHTERS.zip.wallJump === true);

// More platforms depth
const bf = sim.getPlatforms('battlefield', 1600, 900, 15);
check('bf main depth 15', bf.find(p => p.main).depth === 15);

// More blastZone scale 0
const plats = sim.getPlatforms('fd', 1600, 900, 10);
const bz0 = sim.blastZone(plats, 'fd', STAGES, 0);
check('blastZone scale 0 still numbers', typeof bz0.left === 'number');

// More checkBlast stocks 0 no crash
const zero = { x: -100, y: 300, stocks: 0, hp: 0 };
const b = { left: 0, right: 1000, top: 0, bottom: 600 };
check('checkBlast stocks 0 still true', sim.checkBlast(zero, b) === true && zero.stocks === -1);

// More meleeKB angle not used but formula
check('meleeKB high pct high', sim.meleeKB(300, 15, 30, 110, 90) > sim.meleeKB(50, 5, 10, 50, 100));

// More startMatch more players
const many = [{id:0},{id:1},{id:2},{id:3}];
sim.startMatch(many);
check('startMatch 4 players stocks', many.every(p => p.stocks === 4));

// More respawn more
const r2 = { invincible: 0, hp: 100 };
sim.respawn(r2);
check('respawn invincible 120 again', r2.invincible === 120);

// More ledgeOptions keys
const lo = sim.ledgeOptions({});
check('ledgeOptions has getup', 'getup' in lo);
check('ledgeOptions has jump', 'jump' in lo);

// More setFighter stick airJumps
const st = {};
sim.setFighter(st, 'stick', FIGHTERS);
check('setFighter stick airJumps 1', st.s.airJumps === 1);

console.log(`\nPure-120pct checks: ${passes} pass, ${failures} fail`);
process.exit(failures ? 1 : 0);
