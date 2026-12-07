// Pure-module runner targeting ~50% coverage (M2-ENG-01 next Go)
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
check('exports >= 30', Object.keys(sim).length >= 30);
check('onLand fn', typeof sim.onLand === 'function');
check('ledgeOptions fn', typeof sim.ledgeOptions === 'function');
check('startMatch fn', typeof sim.startMatch === 'function');
check('respawn fn', typeof sim.respawn === 'function');
check('showOver fn', typeof sim.showOver === 'function');

// onLand side effects
const landP = { onGround: false, jumps: 0, helpless: true };
sim.onLand(landP);
check('onLand sets onGround', landP.onGround === true);
check('onLand restores jumps', landP.jumps === 2);
check('onLand clears helpless', landP.helpless === false);

// ledgeOptions
const ledgeOpts = sim.ledgeOptions({ ledge: true });
check('ledgeOptions getup', ledgeOpts.getup === true);
check('ledgeOptions roll', ledgeOpts.roll === true);
check('ledgeOptions attack', ledgeOpts.attack === true);
check('ledgeOptions jump', ledgeOpts.jump === true);

// Match flow
const players = [{ id: 0, hp: 50, stocks: 2, x: 0, y: 0 }, { id: 1, hp: 30, stocks: 1, x: 0, y: 0 }];
const match = sim.startMatch(players);
check('startMatch sets hp 0', players[0].hp === 0 && players[1].hp === 0);
check('startMatch sets stocks 4', players[0].stocks === 4 && players[1].stocks === 4);
check('startMatch sets positions', players[0].x === 400 && players[1].x === 1200);
check('startMatch returns playing', match.matchState === 'playing');

const resp = { hp: 80, invincible: 0, x: 0, y: 0, vx: 5, vy: 5 };
sim.respawn(resp);
check('respawn hp 0', resp.hp === 0);
check('respawn invincible 120', resp.invincible === 120);
check('respawn pos 800/200', resp.x === 800 && resp.y === 200);
check('respawn clears vel', resp.vx === 0 && resp.vy === 0);

const over = sim.showOver(0);
check('showOver matchState over', over.matchState === 'over');
check('showOver winner', over.winner === 0);

// Stages blast
check('STAGES battlefield blast', Array.isArray(STAGES.battlefield.blast) && STAGES.battlefield.blast.length === 4);
check('STAGES fd blast', Array.isArray(STAGES.fd.blast) && STAGES.fd.blast[0] === -246);

// More attacks
check('utilt angle 85', attacks.utilt.angle === 85);
check('dtilt angle 20', attacks.dtilt.angle === 20);
check('uair angle 80', attacks.uair.angle === 80);
check('jab2 dmg 6', attacks.jab2.dmg === 6);
check('nspecial dmg 7', attacks.nspecial.dmg === 7);

// More FIGHTERS
check('stick power 1.0', FIGHTERS.stick.power === 1.0);
check('brick power 1.12', FIGHTERS.brick.power === 1.12);
check('zip power 0.9', FIGHTERS.zip.power === 0.9);
check('stick airMax 5.0', FIGHTERS.stick.airMax === 5.0);
check('zip airMax 6.0', FIGHTERS.zip.airMax === 6.0);
check('stick line 3.2', FIGHTERS.stick.line === 3.2);

// Physics more
const fricZero = { vx: 0.05 };
sim.applyFriction(fricZero, true);
check('applyFriction zeros small vx', fricZero.vx === 0);

// More deriveState edges
const base = { stocks: 4, hitstop: 0, action: null, ledge: false, tumble: false, hitstun: 0, attackFrame: 0, jumpsquat: 0, helpless: false, onGround: true, shielding: false, crouching: false, running: false, dashT: 0, vx: 0 };
check('deriveState idle vx small', sim.deriveState({...base, vx: 0.3}) === 'idle');

console.log(`\nPure-50pct checks: ${passes} pass, ${failures} fail`);
process.exit(failures ? 1 : 0);
