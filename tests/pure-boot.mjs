// Aggressive pure-module boot (M2-ENG-01 one-go attempt)
// Supplies globals so imported sim functions can run more of the suite.
import * as sim from '../src/sim/index.js';
import { FIGHTERS } from '../src/data/fighters.js';
import { attacks } from '../src/data/attacks.js';
import { STAGES } from '../src/data/stages.js';

export function createPureContext() {
  // Minimal DOM stubs
  const dom = {
    getElementById: () => ({ style: {}, classList: { add: () => {}, remove: () => {} }, textContent: '' }),
    querySelector: () => ({ style: {} }),
    addEventListener: () => {},
    body: { appendChild: () => {} }
  };

  // Mutable globals that extracted functions close over
  const globals = {
    players: [
      { x: 400, y: 400, vx: 0, vy: 0, hp: 0, stocks: 4, facing: 1, onGround: true, jumps: 2, s: FIGHTERS.stick, action: 'idle', frame: 0 },
      { x: 880, y: 400, vx: 0, vy: 0, hp: 0, stocks: 4, facing: -1, onGround: true, jumps: 2, s: FIGHTERS.stick, action: 'idle', frame: 0 }
    ],
    keys: {},
    settings: { p1: 'stick', p2: 'stick', level: 1, blood: true, mode: 'vs' },
    matchState: 'playing',
    cpuEnabled: false,
    platforms: STAGES.battlefield.plats || [],
    effects: [],
    shake: 0,
    hitstop: 0,
    document: dom,
    window: { innerWidth: 1280, innerHeight: 720 },
    // more as needed
  };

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
    startMatch: (opts = {}) => {
      if (sim.startMatch) return sim.startMatch(opts);
      return { players: globals.players };
    }
  };
}

export async function pureBoot() {
  return createPureContext();
}
