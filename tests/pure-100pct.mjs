// Pure-module runner targeting ~100% of current pure surface (M2-ENG-01 next Go)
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
check('exports >= 55', Object.keys(sim).length >= 55);

// applyFriction exact
const fg = { vx: 10 };
sim.applyFriction(fg, true);
check('applyFriction ground exact 7.8', Math.abs(fg.vx - 7.8) < 0.01);
const fa = { vx: 10 };
sim.applyFriction(fa, false);
check('applyFriction air exact 9.8', Math.abs(fa.vx - 9.8) < 0.01);
const fz = { vx: 0.05 };
sim.applyFriction(fz, true);
check('applyFriction zeros tiny', fz.vx === 0);
const fn = { vx: -10 };
sim.applyFriction(fn, true);
check('applyFriction negative', fn.vx < 0 && Math.abs(fn.vx) < 10);

// clampFall
const cf = { vy: 20, fastFalling: false };
sim.clampFall(cf, 14.5, 18);
check('clampFall maxFall', cf.vy === 14.5);
const cfu = { vy: 10, fastFalling: false };
sim.clampFall(cfu, 14.5, 18);
check('clampFall under max no change', cfu.vy === 10);

// FIGHTERS slideFriction
check('stick slide 0.92', FIGHTERS.stick.slideFriction === 0.92);
check('brick slide 0.86', FIGHTERS.brick.slideFriction === 0.86);
check('zip slide 0.96', FIGHTERS.zip.slideFriction === 0.96);
check('stick fastFall 18', FIGHTERS.stick.fastFall === 18.0);
check('brick fastFall 19.5', FIGHTERS.brick.fastFall === 19.5);
check('zip fastFall 17.5', FIGHTERS.zip.fastFall === 17.5);

// Attacks all startup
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

// Platforms centered
const plats = sim.getPlatforms('battlefield', 1600, 900, 10);
const main = plats.find(p => p.main);
check('platforms main centered', Math.abs(main.x - (1600 - main.w)/2) < 1);
const soft = plats.filter(p => p.soft);
check('soft platforms y lower', soft.every(s => s.y < main.y));

// blastZone FD
const fdplats = sim.getPlatforms('fd', 1600, 900, 10);
const bzfd = sim.blastZone(fdplats, 'fd', STAGES, 1);
check('blastZone FD left negative', bzfd.left < 0);
check('blastZone FD right positive', bzfd.right > 0);

// checkBlast to 0
const bl0 = { x: -100, y: 300, stocks: 1, hp: 10 };
sim.checkBlast(bl0, { left: 0, right: 1000, top: 0, bottom: 600 });
check('checkBlast to 0 stocks', bl0.stocks === 0);

// meleeKB pct/kbg
check('meleeKB higher pct', sim.meleeKB(100, 10, 20, 100, 100) > sim.meleeKB(50, 10, 20, 100, 100));
check('meleeKB higher kbg', sim.meleeKB(50, 10, 20, 150, 100) > sim.meleeKB(50, 10, 20, 50, 100));

// startMatch exact positions
const ps = [{id:0},{id:1}];
sim.startMatch(ps);
check('startMatch p0 x 400', ps[0].x === 400);
check('startMatch p1 x 1200', ps[1].x === 1200);

// respawn vel/pos
const rp = { vx: 10, vy: 10, x: 0, y: 0 };
sim.respawn(rp);
check('respawn vel 0', rp.vx === 0 && rp.vy === 0);
check('respawn pos 800 200', rp.x === 800 && rp.y === 200);

// setFighter stick
const sf = {};
sim.setFighter(sf, 'stick', FIGHTERS);
check('setFighter stick weight 100', sf.s.weight === 100);

// isCpu exact
check('isCpu exact true', sim.isCpu({id:1}, true, 1, () => false) === true);
check('isCpu exact false twoP', sim.isCpu({id:1}, true, 1, () => true) === false);

console.log(`\nPure-100pct checks: ${passes} pass, ${failures} fail`);
process.exit(failures ? 1 : 0);
