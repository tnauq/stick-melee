// Pure-module integrity + behavioral runner (M2-ENG-01 - expanded further)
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
check('60+ sim exports', Object.keys(sim).length >= 60);
check('simStep is function', typeof sim.simStep === 'function');
check('startAttack is function', typeof sim.startAttack === 'function');
check('meleeKB is function', typeof sim.meleeKB === 'function');
check('hitTest is function', typeof sim.hitTest === 'function');
check('cpuThink is function', typeof sim.cpuThink === 'function');
check('startMatch is function', typeof sim.startMatch === 'function');
check('controlPlayer is function', typeof sim.controlPlayer === 'function');
check('applyHit is function', typeof sim.applyHit === 'function');
check('staledDamage is function', typeof sim.staledDamage === 'function');
check('hitlagFrames is function', typeof sim.hitlagFrames === 'function');
check('updatePlayer is function', typeof sim.updatePlayer === 'function');
check('applyDI is function', typeof sim.applyDI === 'function');
check('stepAction is function', typeof sim.stepAction === 'function');
check('chooseAttack is function', typeof sim.chooseAttack === 'function');

// Data
check('FIGHTERS has stick', !!FIGHTERS.stick);
check('stick weight 100', FIGHTERS.stick.weight === 100);
check('brick weight 125', FIGHTERS.brick.weight === 125);
check('zip weight 80', FIGHTERS.zip.weight === 80);
check('attacks has jab', !!attacks.jab);
check('jab dmg defined', attacks.jab.dmg > 0);
check('fsmash dmg > jab', attacks.fsmash.dmg > attacks.jab.dmg);
check('STAGES has battlefield', !!STAGES.battlefield);
check('nair exists', !!attacks.nair);
check('uair exists', !!attacks.uair);
check('dair exists', !!attacks.dair);
check('fair exists', !!attacks.fair);
check('bair exists', !!attacks.bair);
check('utilt exists', !!attacks.utilt);
check('dtilt exists', !!attacks.dtilt);
check('ftilt exists', !!attacks.ftilt);
check('usmash exists', !!attacks.usmash);
check('dsmash exists', !!attacks.dsmash);
check('sspecial exists', !!attacks.sspecial);
check('dspecial exists', !!attacks.dspecial);
check('uspecial exists', !!attacks.uspecial);

// Behavioral (basic)
const kb = sim.meleeKB(50, 5, 10, 50);
check('meleeKB returns number', typeof kb === 'number' && kb > 0);
check('meleeKB scales with dmg', sim.meleeKB(50, 10, 10, 50) > kb);

// More pure behavioral
const players = [
  { id: 0, x: 400, y: 400, hp: 0, s: FIGHTERS.stick, facing: 1, onGround: true, jumps: 2, kbVx: 5, kbVy: -3, attackFrame: 0, action: null },
  { id: 1, x: 450, y: 400, hp: 0, s: FIGHTERS.stick, facing: -1, onGround: true, jumps: 2, kbVx: 0, kbVy: 0 }
];
sim.startAttack(players[0], 'jab');
check('startAttack sets type', players[0].attackType === 'jab');

const kb2 = sim.meleeKB(50, 8, 20, 100);
check('meleeKB higher at higher pct', kb2 > kb);

// staledDamage basic
const stale = sim.staledDamage(players[0], 'jab', 5);
check('staledDamage returns number', typeof stale === 'number' && stale > 0);

// hitlag
const hl = sim.hitlagFrames(12);
check('hitlagFrames returns number', typeof hl === 'number' && hl >= 3);
const hlCap = sim.hitlagFrames(100);
check('hitlagFrames caps at 20', hlCap <= 20);

// applyDI smoke
sim.applyDI(players[0]);
check('applyDI runs without throw', true);

// applyHit smoke
if (typeof sim.applyHit === 'function') {
  const a = players[0], v = players[1];
  const hpBefore = v.hp || 0;
  sim.applyHit(a, v, 6, 15, 30);
  check('applyHit increases hp', (v.hp || 0) > hpBefore);
}

// stepAction smoke
if (typeof sim.stepAction === 'function') {
  players[0].action = 'roll';
  sim.stepAction(players[0]);
  check('stepAction runs without throw', true);
}

// cpuThink smoke
if (typeof sim.cpuThink === 'function') {
  sim.cpuThink(players[1], players[0], {});
  check('cpuThink runs without throw', true);
}

// simStep smoke
if (typeof sim.simStep === 'function') {
  sim.simStep(players, [{}, {}], {}, 0);
  check('simStep runs without throw', true);
}

// updatePlayer smoke
if (typeof sim.updatePlayer === 'function') {
  sim.updatePlayer(players[0], {});
  check('updatePlayer runs without throw', true);
}

// controlPlayer smoke
if (typeof sim.controlPlayer === 'function') {
  sim.controlPlayer(players[0], {});
  check('controlPlayer runs without throw', true);
}

// startMatch smoke
if (typeof sim.startMatch === 'function') {
  const res = sim.startMatch({ countdown: 0 });
  check('startMatch runs without throw', res !== undefined);
}

// Pure boot smoke
try {
  const { pureBoot } = await import('./pure-boot.mjs');
  const g = await pureBoot();
  check('pureBoot returns g', !!g && typeof g.update === 'function');
  check('pureBoot has players', Array.isArray(g.players) && g.players.length === 2);
  g.update();
  check('pure update runs', true);
  g.startAttack(g.players[0], 'uspecial');
  check('pure startAttack uspecial', g.players[0].attackType === 'uspecial');
} catch (e) {
  check('pureBoot smoke', false);
  console.log('pureBoot error:', e.message);
}

console.log(`\nPure checks: ${passes} pass, ${failures} fail`);
process.exit(failures ? 1 : 0);
