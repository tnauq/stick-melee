// Pure-module runner targeting ~90% coverage (M2-ENG-01 next Go)
import * as sim from '../src/sim/index.js';
import { FIGHTERS } from '../src/data/fighters.js';
import { attacks } from '../src/data/attacks.js';

let passes = 0, failures = 0;
function check(name, cond) {
  if (cond) { passes++; console.log('PASS  ' + name); }
  else { failures++; console.log('FAIL  ' + name); }
}

// Integrity
check('exports >= 50', Object.keys(sim).length >= 50);
check('updatePlayer fn', typeof sim.updatePlayer === 'function');
check('WORLD_W', sim.WORLD_W === 1600);
check('WORLD_H', sim.WORLD_H === 900);
check('gravity', sim.gravity === 0.72);
check('maxFall', sim.maxFall === 14.5);
check('fastFall', sim.fastFall === 18.0);
check('groundFriction', sim.groundFriction === 0.78);
check('airFriction', sim.airFriction === 0.98);
check('walkSpeed', sim.walkSpeed === 5.2);
check('dashSpeed', sim.dashSpeed === 8.8);

// updatePlayer
const up = { vx: 0 };
sim.updatePlayer(up, { left: true }, {});
check('updatePlayer left vx -4', up.vx === -4);
sim.updatePlayer(up, { right: true }, {});
check('updatePlayer right vx 4', up.vx === 4);
sim.updatePlayer(up, {}, {});
check('updatePlayer none no change', up.vx === 4); // last set

// FIGHTERS match world
check('stick gravity matches', FIGHTERS.stick.gravity === sim.gravity);
check('stick maxFall matches', FIGHTERS.stick.maxFall === sim.maxFall);
check('stick fastFall matches', FIGHTERS.stick.fastFall === sim.fastFall);
check('stick walk matches', FIGHTERS.stick.walk === sim.walkSpeed);
check('stick dash matches', FIGHTERS.stick.dash === sim.dashSpeed);

// Attacks completeness
check('jab recovery 4', attacks.jab.recovery === 4);
check('ftilt active 3', attacks.ftilt.active === 3);
check('utilt recovery 9', attacks.utilt.recovery === 9);
check('dtilt active 2', attacks.dtilt.active === 2);
check('nair recovery 8', attacks.nair.recovery === 8);
check('fair recovery 10', attacks.fair.recovery === 10);
check('bair recovery 12', attacks.bair.recovery === 12);
check('uair recovery 9', attacks.uair.recovery === 9);
check('dair active 3', attacks.dair.active === 3);
check('fsmash active 4', attacks.fsmash.active === 4);
check('usmash recovery 14', attacks.usmash.recovery === 14);
check('dsmash recovery 15', attacks.dsmash.recovery === 15);

// More FIGHTERS
check('stick airJumps 1', FIGHTERS.stick.airJumps === 1);
check('brick airJumps 1', FIGHTERS.brick.airJumps === 1);
check('zip airJumps 1', FIGHTERS.zip.airJumps === 1);
check('stick full -17.2', FIGHTERS.stick.full === -17.2);
check('brick full -16.4', FIGHTERS.brick.full === -16.4);
check('zip full -17.6', FIGHTERS.zip.full === -17.6);

// Platforms y
const plats = sim.getPlatforms('battlefield', sim.WORLD_W, sim.WORLD_H, 10);
check('getPlatforms main y > 0', plats.find(p => p.main).y > 0);

// checkBlast multi
const bl = { x: -10, y: 300, stocks: 2, hp: 50 };
const blast = { left: 0, right: 1000, top: 0, bottom: 600 };
sim.checkBlast(bl, blast);
check('checkBlast decrements stocks', bl.stocks === 1);
check('checkBlast clears hp', bl.hp === 0);

// meleeKB extremes
check('meleeKB 200% high', sim.meleeKB(200, 10, 20, 100, 100) > sim.meleeKB(100, 10, 20, 100, 100));
check('meleeKB 0 dmg positive', sim.meleeKB(50, 0, 20, 100, 100) > 0);

// startMatch 3 players
const p3 = [{id:0},{id:1},{id:2}];
const m3 = sim.startMatch(p3);
check('startMatch 3 sets stocks', p3[2].stocks === 4);

// respawn more
const r = { hp: 100, invincible: 0 };
sim.respawn(r);
check('respawn invincible 120', r.invincible === 120);
check('respawn hp 0', r.hp === 0);

// ledgeOptions
const lo = sim.ledgeOptions({});
check('ledgeOptions all true', lo.getup && lo.roll && lo.attack && lo.jump);

console.log(`\nPure-90pct checks: ${passes} pass, ${failures} fail`);
process.exit(failures ? 1 : 0);
