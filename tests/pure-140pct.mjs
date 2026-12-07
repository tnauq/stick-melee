// Pure-module runner targeting ~140% of prior pure surface (M2-ENG-01 next Go)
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
check('exports >= 75', Object.keys(sim).length >= 75);

// applyHit vy from angle
const vUp = { hp: 10, s: { weight: 100 }, lastKB: 0, hitstop: 0, hitstun: 0, vy: 0 };
sim.applyHit({}, vUp, 10, 20, 90, 100); // 90 degrees up
check('applyHit vy negative for 90 deg', vUp.vy < 0);
const vDown = { hp: 10, s: { weight: 100 }, lastKB: 0, hitstop: 0, hitstun: 0, vy: 0 };
sim.applyHit({}, vDown, 10, 20, 270, 100); // 270 down
check('applyHit vy positive for 270 deg', vDown.vy > 0);

// controlPlayer / updatePlayer vx edges
const cpL = { vx: 0 };
sim.controlPlayer(cpL, { left: true });
check('controlPlayer left vx -4', cpL.vx === -4);
const upR = { vx: 0 };
sim.updatePlayer(upR, { right: true }, {});
check('updatePlayer right vx 4', upR.vx === 4);
const cpNone = { vx: 5 };
sim.controlPlayer(cpNone, {});
check('controlPlayer none no change', cpNone.vx === 5);

// Attacks bkb exact
check('jab bkb 20', attacks.jab.bkb === 20);
check('jab2 bkb 25', attacks.jab2.bkb === 25);
check('ftilt bkb 40', attacks.ftilt.bkb === 40);
check('utilt bkb 35', attacks.utilt.bkb === 35);
check('dtilt bkb 30', attacks.dtilt.bkb === 30);
check('nair bkb 20', attacks.nair.bkb === 20);
check('fair bkb 30', attacks.fair.bkb === 30);
check('bair bkb 40', attacks.bair.bkb === 40);
check('uair bkb 30', attacks.uair.bkb === 30);
check('dair bkb 40', attacks.dair.bkb === 40);
check('fsmash bkb 60', attacks.fsmash.bkb === 60);
check('usmash bkb 50', attacks.usmash.bkb === 50);
check('dsmash bkb 50', attacks.dsmash.bkb === 50);

// FIGHTERS short/full hop
check('stick short -12.4', FIGHTERS.stick.short === -12.4);
check('stick full -17.2', FIGHTERS.stick.full === -17.2);
check('brick short -11.0', FIGHTERS.brick.short === -11.0);
check('brick full -16.4', FIGHTERS.brick.full === -16.4);
check('zip short -13.0', FIGHTERS.zip.short === -13.0);
check('zip full -17.6', FIGHTERS.zip.full === -17.6);

// Platforms soft y
const plats = sim.getPlatforms('battlefield', 1600, 900, 10);
const soft = plats.filter(p => p.soft);
const main = plats.find(p => p.main);
check('soft y lower than main', soft.every(s => s.y < main.y));
check('soft count 3', soft.length === 3);

// blastZone FD
const fdplats = sim.getPlatforms('fd', 1600, 900, 10);
const bzfd = sim.blastZone(fdplats, 'fd', STAGES, 1);
check('blastZone FD left < 0', bzfd.left < 0);
check('blastZone FD right > 0', bzfd.right > 0);

// checkBlast left/right
const blL = { x: -10, y: 300, stocks: 2, hp: 10 };
sim.checkBlast(blL, { left: 0, right: 1000, top: 0, bottom: 600 });
check('checkBlast left decrements', blL.stocks === 1);
const blR = { x: 1010, y: 300, stocks: 2, hp: 10 };
sim.checkBlast(blR, { left: 0, right: 1000, top: 0, bottom: 600 });
check('checkBlast right decrements', blR.stocks === 1);

// meleeKB weight edges
check('meleeKB higher weight lower KB', sim.meleeKB(50, 10, 20, 100, 150) < sim.meleeKB(50, 10, 20, 100, 80));
check('meleeKB weight 0 high KB', sim.meleeKB(50, 10, 20, 100, 0) > sim.meleeKB(50, 10, 20, 100, 100));

// startMatch positions
const ps = [{id:0},{id:1}];
sim.startMatch(ps);
check('startMatch p0 x 400', ps[0].x === 400);
check('startMatch p1 x 1200', ps[1].x === 1200);
check('startMatch facing', ps[0].facing === 1 && ps[1].facing === -1);

// respawn
const rp = { hp: 20, invincible: 5, x: 100, y: 100, vx: 2, vy: 2 };
sim.respawn(rp);
check('respawn clears hp', rp.hp === 0);
check('respawn sets inv 120', rp.invincible === 120);
check('respawn clears vel', rp.vx === 0 && rp.vy === 0);

// setFighter zip gravity
const zf = {};
sim.setFighter(zf, 'zip', FIGHTERS);
check('setFighter zip gravity 0.68', zf.s.gravity === 0.68);
check('setFighter zip fighter', zf.fighter === 'zip');

console.log(`\nPure-140pct checks: ${passes} pass, ${failures} fail`);
process.exit(failures ? 1 : 0);
