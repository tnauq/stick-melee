// Aggressive pure-module boot (M2-ENG-01 - enhanced for harness switch)
// Supplies globals so imported sim functions can run more of the suite.
import * as sim from '../src/sim/index.js';
import { FIGHTERS } from '../src/data/fighters.js';
import { attacks } from '../src/data/attacks.js';
import { STAGES } from '../src/data/stages.js';

export function createPureContext() {
  // Minimal DOM stubs
  const dom = {
    getElementById: () => ({ style: {}, classList: { add: () => {}, remove: () => {}, contains: () => false }, textContent: '', addEventListener: () => {} }),
    querySelector: () => ({ style: {} }),
    addEventListener: () => {},
    body: { appendChild: () => {} }
  };

  // Mutable globals that extracted functions close over
  const globals = {
    players: [
      { id: 0, x: 400, y: 400, vx: 0, vy: 0, hp: 0, stocks: 4, facing: 1, onGround: true, jumps: 2, s: FIGHTERS.stick, action: null, frame: 0, input: {}, attackFrame: 0, attackType: null, kbVx: 0, kbVy: 0 },
      { id: 1, x: 880, y: 400, vx: 0, vy: 0, hp: 0, stocks: 4, facing: -1, onGround: true, jumps: 2, s: FIGHTERS.stick, action: null, frame: 0, input: {}, attackFrame: 0, attackType: null, kbVx: 0, kbVy: 0 }
    ],
    keys: {},
    settings: { p1: 'stick', p2: 'stick', level: 1, blood: true, mode: 'vs' },
    matchState: 'playing',
    cpuEnabled: false,
    platforms: STAGES.battlefield.plats || [],
    effects: [],
    shake: 0,
    hitstop: 0,
    frame: 0,
    document: dom,
    window: { innerWidth: 1280, innerHeight: 720, devicePixelRatio: 2 },
    // more as needed
  };

  const ctx = new Proxy(globals, {
    get(t, k) { return t[k]; },
    set(t, k, v) { t[k] = v; return true; }
  });

  const g = {
    sim,
    FIGHTERS,
    attacks,
    STAGES,
    globals: ctx,
    players: globals.players,
    keys: globals.keys,
    startMatch: (opts = {}) => {
      if (sim.startMatch) return sim.startMatch(opts);
      globals.matchState = 'playing';
      return { players: globals.players };
    },
    update: () => {
      if (sim.simStep) {
        sim.simStep(globals.players, [globals.players[0].input || {}, globals.players[1].input || {}], {}, globals.frame);
      }
      globals.frame = (globals.frame || 0) + 1;
    },
    startAttack: (p, type, heavy = false) => {
      if (sim.startAttack) sim.startAttack(p, type, heavy);
      else { p.attackType = type; p.attackFrame = 1; }
    },
    setCpu: (v) => { globals.cpuEnabled = v; },
    state: () => globals.matchState,
    opt: (name) => {
      try { return sim[name] || globals[name]; } catch (e) { return undefined; }
    },
    // Stubs for suite compatibility
    render: () => {},
    getCamera: () => ({ x: 0, y: 0, scale: 1 }),
    restartMatch: () => { globals.matchState = 'playing'; },
    setJoy: (x, y) => {},
    fastFall: 18,
    shortHop: 16,
    fullJump: 22,
    WORLD_W: 1600,
    WORLD_H: 900,
    // Add more as pure path matures
  };

  return g;
}

export async function pureBoot() {
  return createPureContext();
}
