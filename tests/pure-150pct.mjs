// Pure-module runner targeting ~150% coverage (M2-ENG-01 final ~10%)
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

// applyHit now sets lastHit
const hit = { hp: 0, s: { weight: 100 }, lastHit: false };
sim.applyHit({}, hit, 10, 20, 0, 100);
check('applyHit sets lastHit true', hit.lastHit === true);

// More cpuThink high
const cpuHigh = { hp: 100, action: null };
sim.cpuThink(cpuHigh, {});
check('cpuThink high shields', cpuHigh.action === 'shield');

// More simStep multi player
const multi = [{id:0, vx:0}, {id:1, vx:0}];
const inps = [{left:true}, {right:true}];
const r = sim.simStep(multi, inps, {}, 5);
check('simStep multi advances', r.frame === 6);
check('simStep multi left', multi[0].vx === -4);
check('simStep multi right', multi[1].vx === 4);

// More attacks active
check('jab active 2', attacks.jab.active === 2);
check('jab2 active 2', attacks.jab2.active === 2);
check('ftilt active 3', attacks.ftilt.active === 3);
check('utilt active 3', attacks.utilt.active === 3);
check('dtilt active 2', attacks.dtilt.active === 2);
check('nair active 5', attacks.nair.active === 5);
check('fair active 3', attacks.fair.active === 3);
check('bair active 3', attacks.bair.active === 3);
check('uair active 4', attacks.uair.active === 4);
check('dair active 3', attacks.dair.active === 3);
check('fsmash active 4', attacks.fsmash.active === 4);
check('usmash active 5', attacks.usmash.active === 5);
check('dsmash active 4', attacks.dsmash.active === 4);

// More platforms soft count
const bf = sim.getPlatforms('battlefield', 1600, 900, 10);
check('bf soft 3', bf.filter(p => p.soft).length === 3);
check('bf main 1', bf.filter(p => p.main).length === 1);

// More blastZone numbers
const plats = sim.getPlatforms('fd', 1600, 900, 10);
const bz = sim.blastZone(plats, 'fd', STAGES, 1);
check('blast left number', typeof bz.left === 'number');
check('blast right number', typeof bz.right === 'number');
check('blast top number', typeof bz.top === 'number');
check('blast bottom number', typeof bz.bottom === 'number');

// More checkBlast bottom
const bot = { x: 500, y: 700, stocks: 1, hp: 0 };
const b = { left: 0, right: 1000, top: 0, bottom: 600 };
check('checkBlast bottom stocks 0', sim.checkBlast(bot, b) === true && bot.stocks === 0);

// More meleeKB high dmg
check('meleeKB high dmg higher', sim.meleeKB(50, 20, 10, 100, 100) > sim.meleeKB(50, 5, 10, 100, 100));

// More startAttack type
const at = {};
sim.startAttack(at, 'nair');
check('startAttack type nair', at.attackType === 'nair');
check('startAttack frame 0', at.attackFrame === 0);

// More onLand helpless
const hl = { onGround: false, helpless: true, jumps: 1 };
sim.onLand(hl, true);
check('onLand clears helpless', hl.helpless === false);

// More setFighter stick name
const s = {};
sim.setFighter(s, 'stick', FIGHTERS);
check('setFighter stick name Stick', s.s.name === 'Stick');

console.log(`\nPure-150pct checks: ${passes} pass, ${failures} fail`);
process.exit(failures ? 1 : 0);
