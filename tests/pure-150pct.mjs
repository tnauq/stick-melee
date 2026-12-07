// Pure-module runner targeting ~150% coverage (M2-ENG-01 final Go)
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

// More applyHit facing edges
const face90 = { hp: 0, s: { weight: 100 }, facing: 0 };
sim.applyHit({}, face90, 10, 20, 90, 100);
check('applyHit facing +1 for 90', face90.facing === 1);
const face270 = { hp: 0, s: { weight: 100 }, facing: 0 };
sim.applyHit({}, face270, 10, 20, 270, 100);
check('applyHit facing +1 for 270', face270.facing === 1);

// More simStep
const players = [{id:0, vx:0, onGround: true}];
const inputs = [{right:true}];
const res = sim.simStep(players, inputs, {}, 0);
check('simStep advances to 1', res.frame === 1);
check('simStep updatePlayer right', players[0].vx === 4);

// More cpuThink
const cpu0 = { hp: 0, action: null };
sim.cpuThink(cpu0, {});
check('cpuThink 0 approaches', cpu0.action === 'approach');

// More attacks startup
check('jab startup 2', attacks.jab.startup === 2);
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

// More FIGHTERS line
check('stick line 3.2', FIGHTERS.stick.line === 3.2);
check('brick line 4.6', FIGHTERS.brick.line === 4.6);
check('zip line 2.6', FIGHTERS.zip.line === 2.6);

// More platforms
const bf = sim.getPlatforms('battlefield', 1600, 900, 10);
check('BF platforms length 4', bf.length === 4);
check('BF main y positive', bf[0].y > 0);

// More blastZone
const bz = sim.blastZone(bf, 'battlefield', STAGES, 1);
check('blastZone left number', typeof bz.left === 'number');
check('blastZone right > left', bz.right > bz.left);

// More checkBlast
const out = { x: -50, y: 300, stocks: 1, hp: 10 };
const b = { left: 0, right: 1000, top: 0, bottom: 600 };
check('checkBlast out true', sim.checkBlast(out, b) === true);

// More meleeKB
check('meleeKB positive always', sim.meleeKB(0, 0, 0, 0, 100) >= 0);

// More startMatch
const p = [{id:0}];
const m = sim.startMatch(p);
check('startMatch single player', p[0].stocks === 4);

// More respawn
const r = { hp: 50, invincible: 0 };
sim.respawn(r);
check('respawn hp 0', r.hp === 0);

// More onLand
const land = { onGround: false, jumps: 1, helpless: true };
sim.onLand(land);
check('onLand sets ground', land.onGround === true);

// More setFighter
const st = {};
sim.setFighter(st, 'stick', FIGHTERS);
check('setFighter stick name', st.s.name === 'Stick');

console.log(`\nPure-150pct checks: ${passes} pass, ${failures} fail`);
process.exit(failures ? 1 : 0);
