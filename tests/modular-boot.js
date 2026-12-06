// Modular boot helper for pure-module harness (M2-ENG-01)
export async function loadSim() {
  return import('../src/sim/index.js');
}

export async function loadData() {
  return import('../src/data/fighters.js');
}

export async function loadMain() {
  return import('../src/main.js');
}

export async function pureBoot() {
  const sim = await loadSim();
  const data = await loadData();
  return { sim, data };
}

// Sync-friendly preload note
export const pureReady = pureBoot().then(mod => {
  console.log('Pure modules preloaded for harness');
  return mod;
});
