PROPOSAL: M4-DET-01a-2
Lane: Harper | After: none
Why: Math.random() calls in onLand (cpuTech), cpuThink (lpGo, diMode, egGo, hogGo, dtGo, recoverFail, jump, dd, shield, grab, etc.), cpuOosGrab, and simStep (cpuWallTech, cpuCeilTech) make CPU decisions non-replayable across restarts. ROADMAP M4-DET-01 requires per-slot streams seeded at restartMatch.
Change: Add const cpuRng = [mulberry32(0), mulberry32(0)]; function cpuRand(slot) { return cpuRng[slot](); } near top. In restartMatch, seed cpuRng[0/1] = mulberry32(Math.floor(Math.random() * 0xffffffff)) or fixed if REVIEWER. Replace all listed Math.random() with cpuRand(c.id) or cpuRand(p.id). Split to <=8 blocks if needed. Count remaining Math.random in sim == 0.
Data: estimate; mulberry32 is a standard deterministic PRNG.
Pitfall: Do not replace presentation Math.random (particles, blood, music). Seed after players exist. Harness must stay deterministic.
Done when: identical seeds produce identical CPU decisions over 300 frames; sim Math.random count == 0; CPU sections 200, 227-239, 248 counts measured by reviewer.
Edit sites: restartMatch (view/index-12.txt), onLand (view/index-08.txt), cpuThink/cpuOosGrab (view/index-09.txt), simStep tech (view/index-10.txt). No overlap with open items.
<<<<<<< ANCHOR view/index-08.txt
function onLand(p, was) {
  p.djRise = false;
  p.ledgeInvUsed = false;
  if (p.action && /grabbed|hold|pummel|throw|ledge/.test(p.action.type)) return;
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-09.txt
  if (!tLedgeOpt || !cpuEnabled) M.lpGo = null; else if (M.lpGo == null) M.lpGo = !dummy && cpuLevelNum() >= 7 && Math.random() < CPU_LPUNISH[cpuLevelNum() - 1];   // one dice per hang
  const view = delayed;   // M1-CPU-02: reactive reads see the target as it was reactFrames ago, null until that much history exists; own body, spacing (dist / ad from t) and recovery stay live
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-10.txt
          const cpuWallTech = isCpu(p) && Math.random() < cpuLv().tech;
          if (p.hitstun > 0 && (p.techT > 0 || cpuWallTech) && !p.action) {
>>>>>>> ANCHOR
