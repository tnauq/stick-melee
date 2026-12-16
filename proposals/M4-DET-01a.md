PROPOSAL: M4-DET-01a
Lane: Harper | After: none
Why: Math.random() is used in cpuThink (26 times), onLand (2), cpuOosGrab (1), simStep wall/ceiling tech (2) for non-deterministic CPU decisions; a harness that restarts mid-match cannot replay the same CPU choices because the global Math.random stream advances. ROADMAP M4-DET-01: per-slot streams seeded at restartMatch so the same seed gives the same match.
Change: add cpuRng = [mulberry32(seed0), mulberry32(seed1)] at top; function cpuRand(slot) { return cpuRng[slot](); }; seed from Math.random() * 0xffffffff at restartMatch. Replace every Math.random() in the listed sites with cpuRand(c.id) or cpuRand(p.id). Split into <=8 blocks per edit file if needed. Keep harness determinism by seeding from a fixed value when REVIEWER=1.
Data: estimate; mulberry32 is a standard 32-bit PRNG (no Melee source needed; pure determinism).
Pitfall: do not replace Math.random() used for presentation (particles, blood, music); only the 31 sim ones. Seeding must happen after players exist so slot maps to id.
Done when: two runs with the same seed produce identical CPU stick / attack decisions over 300 updates; Math.random() count in sim functions drops to 0; sections 200 / 227-239 counts may shift (measure them).
Edit sites: restartMatch, cpuThink, onLand, cpuOosGrab, simStep (tech). No overlap with open items 51/61/62/65/66.
<<<<<<< ANCHOR view/index-09.txt
  if (!tLedgeOpt || !cpuEnabled) M.lpGo = null; else if (M.lpGo == null) M.lpGo = !dummy && cpuLevelNum() >= 7 && Math.random() < CPU_LPUNISH[cpuLevelNum() - 1];   // one dice per hang
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-07.txt
function onLand(p) {
  if (p.tumble) {
>>>>>>> ANCHOR
