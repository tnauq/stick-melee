// Modular boot helper for pure-module harness (M2-ENG-01)
// Usage: after browser stubs, const mod = await import('../src/sim/index.js');
export async function loadSim() {
  return import('../src/sim/index.js');
}

export async function loadData() {
  return import('../src/data/fighters.js');
}

export async function loadMain() {
  return import('../src/main.js');
}

// Example pure module boot for harness
export async function pureBoot() {
  // Browser stubs would go here
  const sim = await loadSim();
  const data = await loadData();
  return { sim, data };
}
