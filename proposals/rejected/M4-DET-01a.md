PROPOSAL: M4-DET-01a
Lane: Benjamin | After: none
Why: Sim path uses Math.random() in many places (cpuThink dice for techchase, edgeair, etc. in index-09; wall/ceil tech in index-10; onLand tech in index-07). No seedable RNG for reproducible non-CPU draws. Tests seed Math.random but can't isolate sim.
Change: Add let simSeed = 1; function simRandom() { simSeed = (simSeed * 1664525 + 1013904223) >>> 0; return simSeed / 4294967296; } (same as fxRandom). In startMatch, if (opts.seed != null) simSeed = opts.seed | 0; else simSeed = (Date.now() ^ (Math.random()*0xffffffff)) >>> 0;. Replace non-CPU Math.random in sim with simRandom. Keep CPU dice on Math.random for now (or move later).
Data: LCG constants from existing fxRandom in index-02.
Pitfall: Do not replace presentation fxRandom or CPU-only dice unless specified. Reset only in startMatch.
Done when: startMatch({seed:42}) makes identical sim outcomes for non-CPU random draws across runs; section tests can vary seed and see different results; existing CPU tests still pass (they use Math.random).
Edit sites: startMatch in view/index-12.txt; a sample Math.random site in view/index-10.txt.
<<<<<<< ANCHOR view/index-12.txt
function startMatch(opts = {}) {
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-10.txt
const cpuWallTech = isCpu(p) && Math.random() < cpuLv().tech;
>>>>>>> ANCHOR

# CI CHECK 2026-12-13T04:14:58-06:00 OK (2 anchors unique, M4-DET-01a is TODO)
# REJECTED 2026-12-13T08:55-06:00 by reviewer: wrong premise. All 30 Math.random calls in the sim (onLand tech, wall / ceiling tech, cpuThink) are CPU dice, so 'replace the non-CPU draws, keep CPU dice on Math.random' changes nothing measurable. ROADMAP M4-DET-01 wants per-slot CPU streams; that rewrite touches every cpuThink dice and the statistical CPU tests, so it waits until the M1 CPU items land. Count and quote the code you change before drafting.
