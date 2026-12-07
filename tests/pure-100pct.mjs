// Pure-module runner targeting ~100% coverage (M2-ENG-01 next ~10%)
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
check('chooseAttack fn', typeof sim.chooseAttack === 'function');
check('sampleP1Input fn', typeof sim.sampleP1Input === 'function');

// chooseAttack light fill aerial
const air = { onGround: false };
check('chooseAttack air up uair', sim.chooseAttack(air, { up: true }, 'tilt', false) === 'uair');
check('chooseAttack air down dair', sim.chooseAttack(air, { down: true }, 'tilt', false) === 'dair');
check('chooseAttack air none nair', sim.chooseAttack(air, {}, 'tilt', false) === 'nair');
const gnd = { onGround: true };
check('chooseAttack ground up utilt', sim.chooseAttack(gnd, { up: true }, 'tilt', false) === 'utilt');
check('chooseAttack ground down dtilt', sim.chooseAttack(gnd, { down: true }, 'tilt', false) === 'dtilt');
check('chooseAttack ground none jab', sim.chooseAttack(gnd, {}, 'tilt', false) === 'jab');

// sampleP1Input stub
const samp = sim.sampleP1Input({}, 0);
check('sampleP1Input returns object', typeof samp === 'object');
check('sampleP1Input move 0', samp.move === 0);
check('sampleP1Input jump false', samp.jump === false);

// More attacks recovery completeness
check('jab recovery 4', attacks.jab.recovery === 4);
check('jab2 recovery 6', attacks.jab2.recovery === 6);
check('ftilt recovery 8', attacks.ftilt.recovery === 8);
check('utilt recovery 9', attacks.utilt.recovery === 9);
check('dtilt recovery 7', attacks.dtilt.recovery === 7);
check('nair recovery 8', attacks.nair.recovery === 8);
check('fair recovery 10', attacks.fair.recovery === 10);
check('bair recovery 12', attacks.bair.recovery === 12);
check('uair recovery 9', attacks.uair.recovery === 9);
check('dair recovery 14', attacks.dair.recovery === 14);
check('fsmash recovery 16', attacks.fsmash.recovery === 16);
check('usmash recovery 14', attacks.usmash.recovery === 14);
check('dsmash recovery 15', attacks.dsmash.recovery === 15);
check('nspecial recovery 10', attacks.nspecial.recovery === 10);
check('sspecial recovery 12', attacks.sspecial.recovery === 12);
check('uspecial recovery 15', attacks.uspecial.recovery === 15);
check('dspecial recovery 12', attacks.dspecial.recovery === 12);

// More FIGHTERS actions (actual)
check('stick has spotdodge', !!FIGHTERS.stick.actions.spotdodge);
check('stick spotdodge dur 27', FIGHTERS.stick.actions.spotdodge.dur === 27);
check('brick has spotdodge', !!FIGHTERS.brick.actions.spotdodge);
check('brick spotdodge dur 32', FIGHTERS.brick.actions.spotdodge.dur === 32);
check('zip has spotdodge', !!FIGHTERS.zip.actions.spotdodge);
check('zip spotdodge dur 25', FIGHTERS.zip.actions.spotdodge.dur === 25);

// More platforms soft exact
const bf = sim.getPlatforms('battlefield', 1600, 900, 10);
const softs = bf.filter(p => p.soft);
check('bf soft count 3', softs.length === 3);
check('bf soft w ~187', softs.every(p => Math.abs(p.w - 187.2) < 1));

// More blastZone scale
const plats = sim.getPlatforms('fd', 1600, 900, 10);
const bz1 = sim.blastZone(plats, 'fd', STAGES, 1);
const bz2 = sim.blastZone(plats, 'fd', STAGES, 2);
check('blastZone scale 2 wider', bz2.right - bz2.left > bz1.right - bz1.left);

// More checkBlast top/bottom more
const top = { x: 500, y: -50, stocks: 2, hp: 10 };
const b = { left: 0, right: 1000, top: 0, bottom: 600 };
check('checkBlast top', sim.checkBlast(top, b) === true && top.stocks === 1);
const bot = { x: 500, y: 650, stocks: 2, hp: 10 };
check('checkBlast bottom', sim.checkBlast(bot, b) === true && bot.stocks === 1);

// More meleeKB weight edges
const light = sim.meleeKB(50, 10, 20, 100, 50);
const heavy = sim.meleeKB(50, 10, 20, 100, 150);
check('meleeKB lighter weight higher kb', light > heavy);

// More startAttack defaults
const def = {};
sim.startAttack(def, 'jab');
check('startAttack default heavy false', def.heavy === false);
check('startAttack default charge 1', def.chargeMult === 1);
check('startAttack hitThisMove false', def.hitThisMove === false);
check('startAttack frame 0', def.attackFrame === 0);

// More onLand was true
const wasAir = { onGround: false, jumps: 1, helpless: true };
sim.onLand(wasAir, true);
check('onLand from air sets ground', wasAir.onGround === true);
check('onLand sets jumps 2', wasAir.jumps === 2);
check('onLand clears helpless', wasAir.helpless === false);

// More setFighter zip
const zip = {};
sim.setFighter(zip, 'zip', FIGHTERS);
check('setFighter zip name', zip.s.name === 'Zip');
check('setFighter zip airMax 6', zip.s.airMax === 6.0);

console.log(`\nPure-100pct checks: ${passes} pass, ${failures} fail`);
process.exit(failures ? 1 : 0);
