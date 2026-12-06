// Expanded pure-module runner for more behavioral coverage (M2-ENG-01)
import * as sim from '../src/sim/index.js';
import { FIGHTERS } from '../src/data/fighters.js';
import { attacks } from '../src/data/attacks.js';
import { STAGES } from '../src/data/stages.js';

async function run() {
  globalThis.window = globalThis;
  globalThis.document = { getElementById: () => ({ style: {}, addEventListener: () => {} }) };
  globalThis.FIGHTERS = FIGHTERS;
  globalThis.attacks = attacks;
  globalThis.STAGES = STAGES;
  Object.assign(globalThis, sim);

  const checks = [];
  checks.push(['FIGHTERS.stick.weight', FIGHTERS.stick.weight === 100]);
  checks.push(['FIGHTERS.brick.weight', FIGHTERS.brick.weight === 125]);
  checks.push(['FIGHTERS.zip.weight', FIGHTERS.zip.weight === 80]);
  checks.push(['attacks.jab.dmg', !!attacks.jab?.dmg]);
  checks.push(['STAGES.battlefield', !!STAGES.battlefield]);
  checks.push(['meleeKB present', typeof sim.meleeKB === 'function']);
  checks.push(['hitlagFrames present', typeof sim.hitlagFrames === 'function']);
  checks.push(['actionable present', typeof sim.actionable === 'function']);
  checks.push(['startAttack present', typeof sim.startAttack === 'function']);
  checks.push(['simStep present', typeof sim.simStep === 'function']);
  if (typeof sim.meleeKB === 'function') {
    checks.push(['meleeKB scales with %', sim.meleeKB(100, 10, 20, 50, 100) > sim.meleeKB(0, 10, 20, 50, 100)]);
  }
  if (typeof sim.hitlagFrames === 'function') {
    checks.push(['hitlagFrames > 0', sim.hitlagFrames(10) > 0]);
  }

  let passed = 0;
  checks.forEach(([name, ok]) => {
    if (ok) { passed++; console.log('PASS', name); }
    else console.log('FAIL', name);
  });
  console.log(`\n${passed}/${checks.length} expanded pure checks passed`);
  process.exit(passed === checks.length ? 0 : 1);
}
run();
