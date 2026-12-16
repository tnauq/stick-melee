PROPOSAL: M4-DET-01a
Lane: Harper | After: none
Why: CPU decisions use shared Math.random() (in onLand cpuTech, cpuOosGrab, simStep wall/ceil tech, and many in cpuThink for DI/hog/edge/techchase/etc.). This makes multi-CPU or harness runs order-dependent. ROADMAP M4-DET-01: deterministic per-slot streams so replay and tests stay stable.
Change: Add cpuRng = [mulberry32(seed0), mulberry32(seed1)] seeded in restartMatch from Math.random() (harness deterministic). cpuRand(c) returns next from the slot's stream. Replace every Math.random() in sim (list: onLand two, cpuOosGrab one, simStep two, cpuThink ~12) with cpuRand(c). Split into parts if >8 blocks. Reviewer measures CPU tests (200, 227-239, 248) on the draft for count shifts.
Data: estimate (mulberry32 standard PRNG; seed from existing Math.random to keep harness). No Melee source needed (CPU only).
Pitfall: Seeding must happen after players exist; do not replace non-CPU Math.random (particles, etc.). onLand anchors must be current (previous draft rejected for stale).
Done when: All CPU Math.random gone; same seed sequence gives identical CPU choices across runs; CPU tests still pass within measured tolerance.
Edit sites: restartMatch (seed), new cpuRand, onLand (index-08), cpuOosGrab/cpuThink (index-09), simStep wall/ceil (index-10). No overlap with open items 73-77.
<<<<<<< ANCHOR view/index-08.txt
  const fastApproach = p.cpu && p.cpu.delay && p.cpu.delay.length && Math.abs((p.cpu.delay[0].x || 0) - p.x) < 80;
  const cpuTech = isCpu(p) && Math.random() < cpuLv().tech * (p.cpu && p.cpu.frames > (cpuLv().reactFrames || 20) ? 1 : 0.6) * (fastApproach ? 1.3 : 1);
>>>>>>>
<<<<<<< ANCHOR view/index-09.txt
if (M.lpGo == null) M.lpGo = !dummy && cpuLevelNum() >= 7 && Math.random() < CPU_LPUNISH[cpuLevelNum() - 1];
>>>>>>>
<<<<<<< ANCHOR view/index-10.txt
      const cpuWallTech = isCpu(p) && Math.random() < cpuLv().tech;
      if (p.hitstun > 0 && (p.techT > 0 || cpuWallTech) && !p.action) {
>>>>>>>
