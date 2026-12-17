ITEM: M4-DET-01a
CHANGELOG:
- Added mulberry32 PRNG, cpuRng streams, cpuRand(p); switched onLand, cpuOosGrab, wall/ceil tech in simStep to cpuRand; reseed in restartMatch
- TODO: M4-DET-01a: harness seed 777: slot 0 seeded LCG(777), slot 1 LCG(LCG(777)), values equal the reference mulberry32; slot 0 draws leave slot 1's sequence alone; onLand, cpuOosGrab and simStep never call Math.random
- Deviation: none
<<<<<<< SEARCH
function cpuOosGrab(c, t) {
=======
function mulberry32(a) { return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }   // M4-DET-01a (exact name): small seeded PRNG, values in [0, 1)
let cpuRng = [mulberry32(1), mulberry32(2)];   // M4-DET-01a (exact name): one stream per player slot; restartMatch reseeds both
function cpuRand(p) { return cpuRng[p.id](); }   // M4-DET-01a (exact name): a CPU dice of player p, from its own slot's stream
function cpuOosGrab(c, t) {
>>>>>>> REPLACE
<<<<<<< SEARCH
  matchFrames = 0; projectiles = [];   // M2-ENG-03a
=======
  matchFrames = 0; projectiles = [];   // M2-ENG-03a
  cpuRng = [0, 1].map(() => mulberry32((Math.random() * 4294967296) >>> 0));   // M4-DET-01a: new seeds each match (the one Math.random left in the sim; M4-DET-03 makes the seed a match input)
>>>>>>> REPLACE
<<<<<<< SEARCH
    const cpuTech = isCpu(p) && Math.random() <
=======
    const cpuTech = isCpu(p) && cpuRand(p) <
>>>>>>> REPLACE
<<<<<<< SEARCH
      const dir = human ? Math.sign((p.input && p.input.move) || 0) : (cpuTech ? [-1, 0, 1][Math.floor(Math.random() * 3)] : 0);
=======
      const dir = human ? Math.sign((p.input && p.input.move) || 0) : (cpuTech ? [-1, 0, 1][Math.floor(cpuRand(p) * 3)] : 0);
>>>>>>> REPLACE
<<<<<<< SEARCH
  return left >= OOS_GRAB_LEFT && Math.abs(t.x - c.x) < OOS_GRAB_X && Math.abs(t.y - c.y) < 30 && c.facing === Math.sign(t.x - c.x) && Math.random() < CPU_OOS[cpuLevelNum() - 1];
=======
  return left >= OOS_GRAB_LEFT && Math.abs(t.x - c.x) < OOS_GRAB_X && Math.abs(t.y - c.y) < 30 && c.facing === Math.sign(t.x - c.x) && cpuRand(c) < CPU_OOS[cpuLevelNum() - 1];
>>>>>>> REPLACE
<<<<<<< SEARCH
const cpuWallTech = isCpu(p) && Math.random() < cpuLv().tech;
=======
const cpuWallTech = isCpu(p) && cpuRand(p) < cpuLv().tech;
>>>>>>> REPLACE
<<<<<<< SEARCH
const cpuCeilTech = p.hitstun > 0 && isCpu(p) && Math.random() < cpuLv().tech;
=======
const cpuCeilTech = p.hitstun > 0 && isCpu(p) && cpuRand(p) < cpuLv().tech;
>>>>>>> REPLACE
