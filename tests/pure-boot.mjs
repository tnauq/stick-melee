// Aggressive pure-module boot (M2-ENG-01 one-go attempt)
// Supplies minimal globals so imported sim functions can run more of the suite.
import * as sim from '../src/sim/index.js';
import { FIGHTERS } from '../src/data/fighters.js';
import { attacks } from '../src/data/attacks.js';
import { STAGES } from '../src/data/stages.js';

export function createPureContext() {
  // Minimal mutable globals that the extracted functions close over
  const globals = {
    players: [],
    keys: {},
    settings: { p1: 'stick', p2: 'stick', level: 1, blood: true },
    matchState: 'playing',
    cpuEnabled: false,
    platforms: [],
    effects: [],
    // add more as needed during migration
  };

  // Attach to a proxy so functions can read/write them
  const ctx = new Proxy(globals, {
    get(t, k) { return t[k]; },
    set(t, k, v) { t[k] = v; return true; }
  });

  return {
    sim,
    FIGHTERS,
    attacks,
    STAGES,
    globals: ctx,
    // convenience
    startMatch: (opts) => sim.startMatch?.(opts) || ({
      players: [
        { x: 400, y: 400, hp: 0, stocks: 4, facing: 1, onGround: true, jumps: 2, s: FIGHTERS.stick },
        { x: 880, y: 400, hp: 0, stocks: 4, facing: -1, onGround: true, jumps: 2, s: FIGHTERS.stick }
      ]
    })
  };
}

export async function pureBoot() {
  return createPureContext();
}
