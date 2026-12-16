PROPOSAL: M4-DET-01a
Lane: Harper | After: none
Why: CPU decisions use Math.random() (e.g. onLand tech roll, cpuThink 26 sites, cpuOosGrab, wall/ceil tech in simStep). No per-slot stream; harness non-deterministic for CPU counts.
Change: Add cpuRng = [mulberry32(seed), mulberry32(seed+1)] seeded in restartMatch from Math.random(); function cpuRand(c) { return cpuRng[c.id](); }. Replace CPU Math.random() calls with cpuRand(c) in at most 8 blocks per part (split a/b/c). Keep human Math.random (particles, shake) untouched.
Data: mulberry32 standard; seed from Math.random() at restart so tests stay deterministic when fixed seed injected.
Pitfall: Do not replace non-CPU Math.random (fxRandom, blood, particles). Recount sites at current HEAD; onLand is function onLand(p, was).
Done when: CPU tech/DI/edgeguard counts in sections 200, 227-239 match measured baseline within variance after seed lock; no change to non-CPU randomness.
Edit sites: restartMatch (seed), onLand (2 randoms), cpuThink, cpuOosGrab, simStep wall/ceil tech. No overlap with open items 67-69.
<<<<<<< ANCHOR view/index-08.txt
function onLand(p, was) {
  p.djRise = false;
  p.ledgeInvUsed = false;
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-11.txt
function restartMatch() {
  matchFrames = 0;
  players.forEach((p, i) => { const f = p.fighter; for (const k of Object.keys(p)) delete p[k]; Object.assign(p, JSON.parse(PLAYER_INIT[i])); setFighter(p, f); });
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-10.txt
          const cpuWallTech = isCpu(p) && Math.random() < cpuLv().tech;
          if (p.hitstun > 0 && (p.techT > 0 || cpuWallTech) && !p.action) {
>>>>>>> ANCHOR

# CI CHECK 2026-12-16T11:20:16-06:00 OK (3 anchors unique, M4-DET-01a is TODO)
