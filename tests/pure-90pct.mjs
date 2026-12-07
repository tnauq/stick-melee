// Pure-module runner targeting ~90% coverage (M2-ENG-01 next ~10%)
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
check('applyFriction fn', typeof sim.applyFriction === 'function');
check('clampFall fn', typeof sim.clampFall === 'function');

// applyFriction exact
const gnd = { vx: 10 };
sim.applyFriction(gnd, true);
check('applyFriction ground 0.78', Math.abs(gnd.vx - 7.8) < 0.01);
const air = { vx: 10 };
sim.applyFriction(air, false);
check('applyFriction air 0.98', Math.abs(air.vx - 9.8) < 0.01);
const tiny = { vx: 0.05 };
sim.applyFriction(tiny, true);
check('applyFriction zeros tiny', tiny.vx === 0);
const neg = { vx: -10 };
sim.applyFriction(neg, true);
check('applyFriction negative', Math.abs(neg.vx + 7.8) < 0.01);

// clampFall exact
const fall = { vy: 20, fastFalling: false };
sim.clampFall(fall, 14.5, 18);
check('clampFall maxFall 14.5', fall.vy === 14.5);
const ff = { vy: 20, fastFalling: true };
sim.clampFall(ff, 14.5, 18);
check('clampFall fastFall after max', ff.vy === 14.5);
const under = { vy: 5, fastFalling: false };
sim.clampFall(under, 14.5, 18);
check('clampFall under max no change', under.vy === 5);

// More world + fighters match
check('stick fastFall matches world', FIGHTERS.stick.fastFall === sim.fastFall);
check('stick slideFriction 0.92', FIGHTERS.stick.slideFriction === 0.92);
check('brick slideFriction 0.86', FIGHTERS.brick.slideFriction === 0.86);
check('zip slideFriction 0.96', FIGHTERS.zip.slideFriction === 0.96);

// More attacks startup
check('jab startup 2', attacks.jab.startup === 2);
check('jab2 startup 3', attacks.jab2.startup === 3);
check('ftilt startup 4', attacks.ftilt.startup === 4);
check('utilt startup 4', attacks.utilt.startup === 4);
check('dtilt startup 3', attacks.dtilt.startup === 3);
check('nair startup 3', attacks.nair.startup === 3);
check('fair startup 5', attacks.fair.startup === 5);
check('bair startup 6', attacks.bair.startup === 6);
check('uair startup 4', attacks.uair.startup === 4);
check('dair startup 5', attacks.dair.startup === 5);
check('fsmash startup 8', attacks.fsmash.startup === 8);
check('usmash startup 6', attacks.usmash.startup === 6);
check('dsmash startup 7', attacks.dsmash.startup === 7);

// More platforms exact positions
const bf = sim.getPlatforms('battlefield', 1600, 900, 10);
const main = bf.find(p => p.main);
check('bf main x centered', Math.abs(main.x - (1600 - 720) / 2) < 1);
check('bf soft y lower', bf.filter(p => p.soft).every(p => p.y < main.y));

// More blastZone FD
const fdplats = sim.getPlatforms('fd', 1600, 900, 10);
const fdbz = sim.blastZone(fdplats, 'fd', STAGES, 1);
check('fd blast left number', typeof fdbz.left === 'number');
check('fd blast right > left', fdbz.right > fdbz.left);

// More checkBlast zero stocks
const zero = { x: -100, y: 300, stocks: 1, hp: 50 };
const b = { left: 0, right: 1000, top: 0, bottom: 600 };
sim.checkBlast(zero, b);
check('checkBlast to 0 stocks', zero.stocks === 0);
check('checkBlast clears hp', zero.hp === 0);

// More meleeKB formula edges
const kb1 = sim.meleeKB(0, 5, 10, 50, 100);
const kb2 = sim.meleeKB(10, 5, 10, 50, 100);
check('meleeKB pct increases', kb2 > kb1);
const kb3 = sim.meleeKB(10, 5, 10, 100, 100);
check('meleeKB kbg increases', kb3 > kb2);

// More startMatch positions
const p0 = { id: 0 }, p1 = { id: 1 };
sim.startMatch([p0, p1]);
check('startMatch p0 x 400', p0.x === 400);
check('startMatch p1 x 1200', p1.x === 1200);
check('startMatch y 500', p0.y === 500 && p1.y === 500);

// More respawn vel zero
const rv = { vx: 10, vy: 10 };
sim.respawn(rv);
check('respawn zeros vx', rv.vx === 0);
check('respawn zeros vy', rv.vy === 0);
check('respawn x 800', rv.x === 800);
check('respawn y 200', rv.y === 200);

// More setFighter
const stick = {};
sim.setFighter(stick, 'stick', FIGHTERS);
check('setFighter stick name', stick.s.name === 'Stick');
check('setFighter stick weight 100', stick.s.weight === 100);

// More isCpu
check('isCpu true exact', sim.isCpu({id: 1}, true, 1, () => false) === true);
check('isCpu false exact', sim.isCpu({id: 1}, true, 0, () => false) === false);

console.log(`\nPure-90pct checks: ${passes} pass, ${failures} fail`);
process.exit(failures ? 1 : 0);
