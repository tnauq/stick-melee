// Pure-module runner targeting ~30% coverage (M2-ENG-01 next Go)
import * as sim from '../src/sim/index.js';
import { FIGHTERS } from '../src/data/fighters.js';
import { attacks } from '../src/data/attacks.js';
import { STAGES } from '../src/data/stages.js';

let passes = 0, failures = 0;
function check(name, cond) {
  if (cond) { passes++; console.log('PASS  ' + name); }
  else { failures++; console.log('FAIL  ' + name); }
}

// Integrity expand
check('exports >= 20', Object.keys(sim).length >= 20);
check('applyHit fn', typeof sim.applyHit === 'function');
check('getPlatforms fn', typeof sim.getPlatforms === 'function');
check('blastZone fn', typeof sim.blastZone === 'function');
check('actionable full', typeof sim.actionable === 'function');
check('staledDamage fn', typeof sim.staledDamage === 'function');

// Fighter stats
check('stick gravity 0.72', FIGHTERS.stick.gravity === 0.72);
check('stick maxFall 14.5', FIGHTERS.stick.maxFall === 14.5);
check('brick weight 125', FIGHTERS.brick.weight === 125);
check('brick gravity 0.8', FIGHTERS.brick.gravity === 0.8);
check('zip weight 80', FIGHTERS.zip.weight === 80);
check('zip gravity 0.66', FIGHTERS.zip.gravity === 0.66);
check('stick walk 5.2', FIGHTERS.stick.walk === 5.2);
check('zip dash 10.4', FIGHTERS.zip.dash === 10.4);

// Attacks more
check('jab startup exists', attacks.jab && (attacks.jab.startup || attacks.jab.s) !== undefined);
check('fsmash dmg > 15', attacks.fsmash && attacks.fsmash.dmg > 15);
check('nair exists', !!attacks.nair);

// applyHit side effects
const victim = { hp: 20, s: { weight: 100 }, lastKB: 0, hitstop: 0 };
const attacker = { id: 0 };
sim.applyHit(attacker, victim, 12, 25, 45, 90);
check('applyHit adds hp', victim.hp === 32);
check('applyHit sets lastKB > 0', victim.lastKB > 0);

// getPlatforms
const plats = sim.getPlatforms('battlefield', 1280, 720, 10);
check('getPlatforms battlefield 4', Array.isArray(plats) && plats.length === 4);
check('getPlatforms main exists', plats.some(p => p.main));
const fdplats = sim.getPlatforms('fd', 1280, 720, 10);
check('getPlatforms fd 1', fdplats.length === 1);

// blastZone basic
if (typeof sim.blastZone === 'function' && plats.length) {
  const bz = sim.blastZone(plats, 'battlefield', STAGES, 1);
  check('blastZone returns object', bz && typeof bz.left === 'number');
}

// actionable conditions
const act = { hitstop: 0, hitstun: 0, shieldStun: 0, action: null, attackFrame: 0, pending: false, jumpsquat: 0, ledge: false, helpless: false };
check('actionable true on clean', sim.actionable(act) === true);
check('actionable false hitstop', sim.actionable({...act, hitstop: 1}) === false);
check('actionable false hitstun', sim.actionable({...act, hitstun: 1}) === false);
check('actionable false action', sim.actionable({...act, action: 'roll'}) === false);
check('actionable false attackFrame', sim.actionable({...act, attackFrame: 1}) === false);

// More deriveState
const base = { stocks: 4, hitstop: 0, action: null, ledge: false, tumble: false, hitstun: 0, attackFrame: 0, jumpsquat: 0, helpless: false, onGround: true, shielding: false, crouching: false, running: false, dashT: 0, vx: 0 };
check('deriveState shield', sim.deriveState({...base, shielding: true}) === 'shield');
check('deriveState walk', sim.deriveState({...base, vx: 2}) === 'walk');
check('deriveState dash', sim.deriveState({...base, dashT: 3}) === 'dash');
check('deriveState ledge', sim.deriveState({...base, ledge: true}) === 'ledge');
check('deriveState tumble', sim.deriveState({...base, tumble: true}) === 'tumble');
check('deriveState jumpsquat', sim.deriveState({...base, jumpsquat: 2}) === 'jumpsquat');
check('deriveState helpless', sim.deriveState({...base, helpless: true}) === 'helpless');
check('deriveState action', sim.deriveState({...base, action: 'spotdodge'}) === 'action');

// More KB edges
check('meleeKB zero pct positive', sim.meleeKB(0, 5, 10, 80, 100) > 0);
check('meleeKB high pct high', sim.meleeKB(150, 10, 20, 100, 100) > sim.meleeKB(50, 10, 20, 100, 100));

// staledDamage
check('staledDamage reduces', sim.staledDamage(10, [], 'jab') < 10);

console.log(`\nPure-30pct checks: ${passes} pass, ${failures} fail`);
process.exit(failures ? 1 : 0);
