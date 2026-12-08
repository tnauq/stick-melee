// Pure-path smoke for the six proper-closed items (M2-ENG-01)
import { applyWalkTilt, jumpOutOfRunbrake, startDashAttack } from '../src/sim/movement.js';

let pass = 0, fail = 0;
function check(name, cond) { if (cond) { pass++; console.log('PURE-PASS', name); } else { fail++; console.log('PURE-FAIL', name); } }

const p = { action: 'crouch', vx: 0, crouching: false };
applyWalkTilt(p, 1);
check('crouch crawl vx in range', p.vx > 0.1 && p.vx < 2);

const w = { action: null, vx: 0 };
applyWalkTilt(w, 0.4);
check('walk tilt 0.4 under 2', w.vx > 0 && w.vx < 2);

const r = { action: 'runbrake', onGround: true, jumps: 2, s: { short: -11.8 } };
check('jump out of runbrake', jumpOutOfRunbrake(r) && r.onGround === false && r.jumps === 1);

const d = { action: 'dash' };
check('dash attack', startDashAttack(d) && d.attackType === 'dashatk');

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
