// Pure-module runner targeting ~70% coverage (M2-ENG-01 next Go)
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
check('controlPlayer fn', typeof sim.controlPlayer === 'function');
check('WORLD_W', sim.WORLD_W === 1600);
check('gravity', sim.gravity === 0.72);

// More controlPlayer
const p = { vx: 0 };
sim.controlPlayer(p, { left: true });
check('controlPlayer left -5', p.vx === -5);
sim.controlPlayer(p, { right: true });
check('controlPlayer right 5', p.vx === 5);
sim.controlPlayer(p, { left: true, right: true });
check('controlPlayer left priority', p.vx === -5);
sim.controlPlayer(p, {});
check('controlPlayer none 0', p.vx === 0);

// More constants
check('maxFall 14.5', sim.maxFall === 14.5);
check('fastFall 18', sim.fastFall === 18.0);
check('groundFriction 0.78', sim.groundFriction === 0.78);
check('airFriction 0.98', sim.airFriction === 0.98);
check('walkSpeed 5.2', sim.walkSpeed === 5.2);
check('dashSpeed 8.8', sim.dashSpeed === 8.8);

// More FIGHTERS
check('stick walk 5.2', FIGHTERS.stick.walk === 5.2);
check('brick walk 4.3', FIGHTERS.brick.walk === 4.3);
check('zip walk 6.1', FIGHTERS.zip.walk === 6.1);
check('stick dj -15', FIGHTERS.stick.dj === -15.0);
check('brick dj -14.2', FIGHTERS.brick.dj === -14.2);
check('zip dj -15.6', FIGHTERS.zip.dj === -15.6);
check('stick fastFall 18', FIGHTERS.stick.fastFall === 18.0);
check('brick fastFall 19.5', FIGHTERS.brick.fastFall === 19.5);
check('zip fastFall 17.5', FIGHTERS.zip.fastFall === 17.5);

// More attacks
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

// More platforms exact
const bf = sim.getPlatforms('battlefield', 1280, 720, 130);
check('BF main w 720', bf[0].w === 720);
check('BF main x centered', bf[0].x === (1280 - 720) / 2);
check('BF soft platforms 3', bf.filter(p => p.soft).length === 3);

// More blastZone
const bz = sim.blastZone(bf, 'battlefield', STAGES, 5.26);
check('blastZone has all fields', 'left' in bz && 'right' in bz && 'top' in bz && 'bottom' in bz);
check('blastZone left < right', bz.left < bz.right);

// More applyHit
const v = { hp: 0, s: { weight: 100 }, lastKB: 0, hitstop: 0 };
sim.applyHit({}, v, 6, 15, 45, 100);
check('applyHit hitstop for 6', v.hitstop === sim.hitlagFrames(6));

// More staledDamage
check('staledDamage 0 is 0', sim.staledDamage(0, [], 'jab') === 0);
check('staledDamage 100 ~95', Math.abs(sim.staledDamage(100, [], 'jab') - 95) < 0.1);

console.log(`\nPure-70pct checks: ${passes} pass, ${failures} fail`);
process.exit(failures ? 1 : 0);
