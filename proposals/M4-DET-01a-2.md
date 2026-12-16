PROPOSAL: M4-DET-01a
Lane: Harper | After: none
Why: Math.random() is used in CPU decision paths (cpuThink ~26 calls, onLand 2, cpuOosGrab 1, simStep wall/ceiling tech 2) making replays and tests non-deterministic; need per-slot seeded streams so harness can fix seeds.
Change: Add cpuRng = [mulberry32(seed0), mulberry32(seed1)] seeded in restartMatch from Math.random() * 0xffffffff (once, so harness can override); function cpuRand(c) { return cpuRng[c.slot || 0](); }. Replace all Math.random() in sim/CPU paths with cpuRand(c) or cpuRand(p). Split into parts a/b if >8 blocks. Update onLand to current signature onLand(p, was).
Data: mulberry32 from standard JS PRNG (Tommy Ettinger / common implementations); seeds estimate from Math.random for live, fixed for tests.
Pitfall: Do not replace presentation Math.random (particles, shake); only sim decisions. Seed once at restart, not per frame.
Done when: With fixed seeds, CPU actions in sections 200/227-239 produce identical sequences; Math.random count in sim path drops to 0; tests still pass.
Edit sites: restartMatch, cpuThink, onLand, cpuOosGrab, simStep tech checks. No overlap with current open items (STG motion, ENG ledge).
<<<<<<< ANCHOR view/index-09.txt
function onLand(p, was) {
  if (p.action && p.action.type === 'landing') return;
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-10.txt
  const cpuWallTech = isCpu(p) && Math.random() < cpuLv().tech;
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-11.txt
function restartMatch() {
>>>>>>> ANCHOR
