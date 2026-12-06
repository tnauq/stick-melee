// 10% migration batch for pure-module path
import { pureBoot } from './pure-boot.mjs';

const ctx = await pureBoot();
const { sim, globals, FIGHTERS, attacks, STAGES } = ctx;

let passes = 0, failures = 0;
function check(name, cond) {
  if (cond) { passes++; console.log('PASS  ' + name); }
  else { failures++; console.log('FAIL  ' + name); }
}

// Expanded core presence
const coreFns = ['simStep', 'startAttack', 'meleeKB', 'actionable', 'hitTest', 'cpuThink', 'applyHit', 'onLand', 'controlPlayer', 'chooseAttack'];
for (const fn of coreFns) {
  check(fn + ' present', typeof sim[fn] === 'function');
}

// Data integrity
check('FIGHTERS.stick', !!FIGHTERS.stick);
check('attacks.jab', !!attacks.jab);
check('STAGES.battlefield', !!STAGES.battlefield);

// Behavioral batch
const p = globals.players[0];
const opp = globals.players[1];
check('actionable fresh', sim.actionable(p) === true);
const kb5 = sim.meleeKB(p, 5, 10, 50);
const kb15 = sim.meleeKB(p, 15, 10, 50);
check('KB scales', kb15 > kb5);
check('KB positive', kb5 > 0);

try { sim.startAttack(p, 'jab'); check('startAttack jab', true); } catch { check('startAttack jab', false); }
try { sim.startAttack(p, 'ftilt'); check('startAttack ftilt', true); } catch { check('startAttack ftilt', false); }
try { sim.hitTest(p, opp, attacks.jab); check('hitTest jab', true); } catch { check('hitTest jab', false); }
try { sim.hitTest(p, opp, attacks.fsmash); check('hitTest fsmash', true); } catch { check('hitTest fsmash', false); }

// More moves
const moves = ['nair', 'fair', 'bair', 'uair', 'dair', 'uspecial', 'sspecial', 'dspecial'];
for (const m of moves) {
  try { sim.startAttack(p, m); check('startAttack ' + m, true); } catch { check('startAttack ' + m, false); }
}

console.log(`\nPure 10pct batch: ${passes} pass, ${failures} fail`);
process.exit(failures ? 1 : 0);
