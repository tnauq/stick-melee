ITEM: M2-STG-07d
CHANGELOG:
- Added swap: 1500 to both side car motion objects in STAGES.traintop
- Added swapX function before stepPlatforms and wired it into nx and warn
- TODO: section 471's M2-STG-07d: TODO line passes
- Deviation: none

FILE: src/data/stages.js
<<<<<<< SEARCH
motion: { ax: 40, ay: 0, period: 1500, phase: 0 } }, { dx: 480, dy: 0, w: 360, motion: { ax: 40, ay: 0, period: 1500, phase: Math.PI }
=======
motion: { ax: 40, ay: 0, period: 1500, phase: 0, swap: 1500 } }, { dx: 480, dy: 0, w: 360, motion: { ax: 40, ay: 0, period: 1500, phase: Math.PI, swap: 1500 }
>>>>>>> REPLACE

FILE: index.html
<<<<<<< SEARCH
function stepPlatforms() {   // M2-STG-00c (exact name): moving platforms, a pure function of matchFrames; carries the players standing on them
=======
function swapX(q, mf) {   // M2-STG-07d (exact name): where a Train Top side car rests at update mf (its drift not included); q.x0 when it never swaps
  const P = q.motion && q.motion.swap; if (!P) return q.x0;
  const m = platforms[0], c = mf % P, k = Math.floor(mf / P) + (c >= P - 60 ? 1 : 0), onLeft = (q.x0 < m.x) === (k % 2 === 0), slot = onLeft ? m.x - 60 - q.w : m.x + m.w + 60;
  const off = c >= P - 120 && c < P - 60 ? (c - (P - 120)) / 60 : c >= P - 60 ? (P - c) / 60 : 0;   // 0 -> 1 sliding out (1380..1439), 1 -> 0 sliding in (1440..1499)
  return slot + (onLeft ? -1 : 1) * 1500 * off;
}
function stepPlatforms() {   // M2-STG-00c (exact name): moving platforms, a pure function of matchFrames; carries the players standing on them
>>>>>>> REPLACE

<<<<<<< SEARCH
nx = isle ? q.x0 + isle.dx : q.x0 + q.motion.ax * s
=======
nx = isle ? q.x0 + isle.dx : swapX(q, settings.hazards === true ? matchFrames : 0) + q.motion.ax * s
>>>>>>> REPLACE

<<<<<<< SEARCH
q.x = nx; q.y = ny; if (isle) q.away = isle.away;   // M2-STG-10
=======
q.x = nx; q.y = ny; if (isle) q.away = isle.away; if (q.motion.swap) { const c = (settings.hazards === true ? matchFrames : 0) % q.motion.swap; q.warn = c >= q.motion.swap - 180 && c < q.motion.swap - 120 ? q.motion.swap - 120 - c : 0; }   // M2-STG-10; M2-STG-07d: q.warn 60 .. 1 before a car leaves
>>>>>>> REPLACE
