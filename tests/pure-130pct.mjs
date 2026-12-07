// Pure-module runner targeting ~130% of prior pure surface (M2-ENG-01 next Go)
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
check('exports >= 70', Object.keys(sim).length >= 70);

// applyHit vx from angle
const vPos = { hp: 10, s: { weight: 100 }, lastKB: 0, hitstop: 0, hitstun: 0, vx: 0 };
sim.applyHit({}, vPos, 10, 20, 0, 100); // angle 0 degrees
check('applyHit vx positive for 0 deg', vPos.vx > 0);
const vNeg = { hp: 10, s: { weight: 100 }, lastKB: 0, hitstop: 0, hitstun: 0, vx: 0 };
sim.applyHit({}, vNeg, 10, 20, 180, 100); // 180 degrees
check('applyHit vx negative for 180 deg', vNeg.vx < 0);

// cpuThink edges
const c80 = { hp: 80, action: null };
sim.cpuThink(c80, {});
check('cpuThink 80 approach', c80.action === 'approach');
const c81 = { hp: 81, action: null };
sim.cpuThink(c81, {});
check('cpuThink 81 shield', c81.action === 'shield');

// startAction
const act = { action: null, actionFrame: 10 };
sim.startAction(act, 'spotdodge');
check('startAction sets spotdodge', act.action === 'spotdodge');
check('startAction resets frame', act.actionFrame === 0);

// Attacks angles more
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

// FIGHTERS jumpsquat / wallJump
check('stick jumpsquat 3', FIGHTERS.stick.jumpsquat === 3);
check('brick jumpsquat 4', FIGHTERS.brick.jumpsquat === 4);
check('zip jumpsquat 3', FIGHTERS.zip.jumpsquat === 3);
check('stick wallJump 8.5', FIGHTERS.stick.wallJump === 8.5);
check('brick wallJump 7.0', FIGHTERS.brick.wallJump === 7.0);
check('zip wallJump 9.5', FIGHTERS.zip.wallJump === 9.5);

// Platforms main depth
const plats = sim.getPlatforms('battlefield', 1600, 900, 10);
const main = plats.find(p => p.main);
check('platforms main h 18', main.h === 18);
check('platforms main w > 0', main.w > 0);

// blastZone scale 0
const bz0 = sim.blastZone(plats, 'battlefield', STAGES, 0);
check('blastZone scale 0 left 0', bz0.left === 0);
check('blastZone scale 0 right 0', bz0.right === 0);

// checkBlast stocks 0
const bl0 = { x: -10, y: 300, stocks: 0, hp: 5 };
sim.checkBlast(bl0, { left: 0, right: 1000, top: 0, bottom: 600 });
check('checkBlast stocks 0 stays 0', bl0.stocks === 0);

// meleeKB high pct
check('meleeKB 150% > 100%', sim.meleeKB(150, 10, 20, 100, 100) > sim.meleeKB(100, 10, 20, 100, 100));

// startMatch 4 players
const p4 = [{id:0},{id:1},{id:2},{id:3}];
const m4 = sim.startMatch(p4);
check('startMatch 4 sets stocks', p4[3].stocks === 4);
check('startMatch returns playing', m4.matchState === 'playing');

// respawn
const r = { hp: 50, invincible: 0, x: 0, y: 0, vx: 1, vy: 1 };
sim.respawn(r);
check('respawn hp 0', r.hp === 0);
check('respawn inv 120', r.invincible === 120);
check('respawn vel 0', r.vx === 0 && r.vy === 0);

// ledgeOptions keys
const lo = sim.ledgeOptions({});
check('ledgeOptions has getup', 'getup' in lo);
check('ledgeOptions has roll', 'roll' in lo);
check('ledgeOptions has attack', 'attack' in lo);
check('ledgeOptions has jump', 'jump' in lo);

// setFighter airJumps
const sf = {};
sim.setFighter(sf, 'stick', FIGHTERS);
check('setFighter airJumps 1', sf.s.airJumps === 1);

console.log(`\nPure-130pct checks: ${passes} pass, ${failures} fail`);
process.exit(failures ? 1 : 0);
