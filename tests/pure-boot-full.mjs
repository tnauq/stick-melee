// Aggressive pure boot with fuller globals (M2-ENG-01)
export async function pureBootFull() {
  const sim = await import('../src/sim/index.js');
  const fighters = await import('../src/data/fighters.js');
  const attacks = await import('../src/data/attacks.js');
  const stages = await import('../src/data/stages.js');

  // Supply globals similar to inline script
  globalThis.FIGHTERS = fighters.FIGHTERS;
  globalThis.attacks = attacks.attacks;
  globalThis.STAGES = stages.STAGES;
  globalThis.players = [
    { id: 0, x: 0, y: 0, vx: 0, vy: 0, onGround: false, facing: 1, hp: 0, stocks: 4 },
    { id: 1, x: 0, y: 0, vx: 0, vy: 0, onGround: false, facing: -1, hp: 0, stocks: 4 }
  ];
  globalThis.settings = { players: 1 };
  globalThis.keys = {};
  globalThis.touch = {};
  globalThis.frame = 0;

  // Attach all sim exports
  Object.assign(globalThis, sim);

  return { sim, fighters, attacks, stages };
}
