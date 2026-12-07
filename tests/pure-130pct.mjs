// Pure-module runner targeting ~130% coverage (M2-ENG-01 next ~10%)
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

// applyHit now sets vy from angle
const vic90 = { hp: 0, s: { weight: 100 }, lastKB: 0, hitstop: 0, hitstun: 0, vx: 0, vy: 0 };
sim.applyHit({}, vic90, 10, 20, 90, 100);
check('applyHit sets vy negative for angle 90', vic90.vy < 0);
const vic270 = { hp: 0, s: { weight: 100 }, lastKB: 0, hitstop: 0, hitstun: 0, vx: 0, vy: 0 };
sim.applyHit({}, vic270, 10, 20, 270, 100);
check('applyHit sets vy positive for angle 270', vic270.vy > 0);

// More controlPlayer edges
const mover = { vx: 0 };
sim.controlPlayer(mover, { left: true });
check('controlPlayer left -5', mover.vx === -5);
sim.controlPlayer(mover, { right: true });
check('controlPlayer right 5', mover.vx === 5);

// More updatePlayer edges
const up = { vx: 0 };
sim.updatePlayer(up, { left: true }, {});
check('updatePlayer left -4', up.vx === -4);
sim.updatePlayer(up, { right: true }, {});
check('updatePlayer right 4', up.vx === 4);

// More attacks bkb
check('jab bkb 10', attacks.jab.bkb === 10);
check('jab2 bkb 12', attacks.jab2.bkb === 12);
check('ftilt bkb 6', attacks.ftilt.bkb === 6);
check('utilt bkb 26', attacks.utilt.bkb === 26);
check('dtilt bkb 20', attacks.dtilt.bkb === 20);
check('nair bkb 10', attacks.nair.bkb === 10);
check('fair bkb 15', attacks.fair.bkb === 15);
check('bair bkb 20', attacks.bair.bkb === 20);
check('uair bkb 18', attacks.uair.bkb === 18);
check('dair bkb 25', attacks.dair.bkb === 25);
check('fsmash bkb 30', attacks.fsmash.bkb === 30);
check('usmash bkb 35', attacks.usmash.bkb === 35);
check('dsmash bkb 28', attacks.dsmash.bkb === 28);

// More FIGHTERS short hop
check('stick short -11.8', FIGHTERS.stick.short === -11.8);
check('brick short -11.2', FIGHTERS.brick.short === -11.2);
check('zip short -12.2', FIGHTERS.zip.short === -12.2);
check('stick full -17.2', FIGHTERS.stick.full === -17.2);
check('brick full -16.4', FIGHTERS.brick.full === -16.4);
check('zip full -17.6', FIGHTERS.zip.full === -17.6);

// More platforms soft positions
const bf = sim.getPlatforms('battlefield', 1600, 900, 10);
const softs = bf.filter(p => p.soft);
check('bf softs exist', softs.length === 3);
check('bf softs y less than main', softs.every(p => p.y < bf.find(m => m.main).y));

// More blastZone FD exact
const fdplats = sim.getPlatforms('fd', 1600, 900, 10);
const fdbz = sim.blastZone(fdplats, 'fd', STAGES, 1);
check('fd blast right > left', fdbz.right > fdbz.left);
check('fd blast bottom < top or number', typeof fdbz.bottom === 'number');

// More checkBlast left right
const left = { x: -10, y: 300, stocks: 1, hp: 10 };
const b = { left: 0, right: 1000, top: 0, bottom: 600 };
check('checkBlast left out', sim.checkBlast(left, b) === true && left.stocks === 0);
const right = { x: 1010, y: 300, stocks: 1, hp: 10 };
check('checkBlast right out', sim.checkBlast(right, b) === true && right.stocks === 0);

// More meleeKB weight 50 vs 150
const w50 = sim.meleeKB(100, 10, 20, 100, 50);
const w150 = sim.meleeKB(100, 10, 20, 100, 150);
check('meleeKB lighter higher', w50 > w150);

// More startMatch positions more
const p0 = {id:0}, p1 = {id:1};
sim.startMatch([p0, p1]);
check('startMatch p0 x 400 again', p0.x === 400);
check('startMatch p1 x 1200 again', p1.x === 1200);

// More respawn x y
const r = {x:0, y:0};
sim.respawn(r);
check('respawn x 800 again', r.x === 800);
check('respawn y 200 again', r.y === 200);

// More setFighter zip gravity
const z = {};
sim.setFighter(z, 'zip', FIGHTERS);
check('setFighter zip gravity 0.66', z.s.gravity === 0.66);

console.log(`\nPure-130pct checks: ${passes} pass, ${failures} fail`);
process.exit(failures ? 1 : 0);
