// Pure-module runner targeting ~140% coverage (M2-ENG-01 next ~10%)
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

// applyHit now sets facing from angle
const faceRight = { hp: 0, s: { weight: 100 }, facing: 0 };
sim.applyHit({}, faceRight, 10, 20, 0, 100);
check('applyHit facing +1 for angle 0', faceRight.facing === 1);
const faceLeft = { hp: 0, s: { weight: 100 }, facing: 0 };
sim.applyHit({}, faceLeft, 10, 20, 180, 100);
check('applyHit facing -1 for angle 180', faceLeft.facing === -1);

// More cpuThink low hp
const cpuLow = { hp: 10, action: null };
sim.cpuThink(cpuLow, {});
check('cpuThink low approaches', cpuLow.action === 'approach');

// More simStep frame advance
const players = [{id:0, vx:0}];
const inputs = [{left:true}];
const res = sim.simStep(players, inputs, {}, 10);
check('simStep advances frame', res.frame === 11);
check('simStep calls updatePlayer', players[0].vx === -4);

// More attacks kbg
check('jab kbg 50', attacks.jab.kbg === 50);
check('jab2 kbg 60', attacks.jab2.kbg === 60);
check('ftilt kbg 100', attacks.ftilt.kbg === 100);
check('utilt kbg 122', attacks.utilt.kbg === 122);
check('dtilt kbg 70', attacks.dtilt.kbg === 70);
check('nair kbg 80', attacks.nair.kbg === 80);
check('fair kbg 90', attacks.fair.kbg === 90);
check('bair kbg 95', attacks.bair.kbg === 95);
check('uair kbg 100', attacks.uair.kbg === 100);
check('dair kbg 80', attacks.dair.kbg === 80);
check('fsmash kbg 100', attacks.fsmash.kbg === 100);
check('usmash kbg 110', attacks.usmash.kbg === 110);
check('dsmash kbg 90', attacks.dsmash.kbg === 90);

// More FIGHTERS airMax
check('stick airMax 5', FIGHTERS.stick.airMax === 5);
check('brick airMax 4.2', FIGHTERS.brick.airMax === 4.2);
check('zip airMax 6.0', FIGHTERS.zip.airMax === 6.0);

// More platforms main w
const bf = sim.getPlatforms('battlefield', 1600, 900, 10);
check('bf main w 720', bf.find(p => p.main).w === 720);

// More blastZone scale 1 vs 2
const plats = sim.getPlatforms('fd', 1600, 900, 10);
const bz1 = sim.blastZone(plats, 'fd', STAGES, 1);
const bz2 = sim.blastZone(plats, 'fd', STAGES, 2);
check('blastZone scale wider', bz2.right - bz2.left > bz1.right - bz1.left);

// More checkBlast top stocks
const top = { x: 500, y: -10, stocks: 1, hp: 0 };
const b = { left: 0, right: 1000, top: 0, bottom: 600 };
check('checkBlast top stocks 0', sim.checkBlast(top, b) === true && top.stocks === 0);

// More meleeKB electric not in formula but edge
check('meleeKB high kbg higher', sim.meleeKB(100, 10, 20, 150, 100) > sim.meleeKB(100, 10, 20, 50, 100));

// More startAttack heavy
const heavy = {};
sim.startAttack(heavy, 'fsmash', true, 1.5);
check('startAttack heavy true', heavy.heavy === true);
check('startAttack charge 1.5', heavy.chargeMult === 1.5);

// More onLand jumps
const air = { onGround: false, jumps: 0 };
sim.onLand(air, true);
check('onLand sets jumps 2', air.jumps === 2);

// More setFighter brick power
const br = {};
sim.setFighter(br, 'brick', FIGHTERS);
check('setFighter brick power 1.12', br.s.power === 1.12);

console.log(`\nPure-140pct checks: ${passes} pass, ${failures} fail`);
process.exit(failures ? 1 : 0);
