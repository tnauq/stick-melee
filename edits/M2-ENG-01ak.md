ITEM: M2-ENG-01ak
CHANGELOG:
- Moved getPlatforms body and related to src/sim/stage.js as stagePlatforms, stageFormAt, isleTo
- Added imports for WORLD_W etc. and the new functions
- getPlatforms now delegates to stagePlatforms
- TODO: section 472's M2-ENG-01ak: TODO line passes
- Deviation: none

FILE: src/sim/stage.js
<<<<<<< SEARCH
import { STAGES } from '../data/stages.js';
=======
import { STAGES } from '../data/stages.js';
import { WORLD_W, WORLD_H, STAGE_DEPTH } from '../data/const.js';
>>>>>>> REPLACE

<<<<<<< SEARCH
export function surfaceY(s, x) { return s.slope ? s.y + Math.max(0, Math.min(s.w, x - s.x)) * s.slope : s.y; }   // M2-STG-08b (exact name): a surface's height at x (flat: s.y)
=======
export function stageFormAt(key, mf) { const S = STAGES[key] || STAGES.battlefield; return S.cycle ? arenaForm(mf) : 'base'; } // M2-ENG-01ak (exact name): the form whose platforms are out at update mf
export function isleTo(q) { const A = isleAt(STAGES.isles.isles, q.set, 0); q.x = q.x0 + A.dx; q.away = A.away; return q; } // M2-STG-10 (exact name): puts a piece of the Floating Isles where a match begins; stepPlatforms takes it from there
export function stagePlatforms(key, mf) { // M2-ENG-01ak (exact name): the platform list of stage key at update mf (was getPlatforms' body; pure)
  const S = STAGES[key] || STAGES.battlefield, mainW = S.main.w;
  const mainX = (WORLD_W - mainW) / 2, mainY = WORLD_H * 0.68;
  const form = stageFormAt(key, mf);
  return [{ x: mainX, y: mainY, w: mainW, h: 18, main: true, soft: false, depth: STAGE_DEPTH, ledges: S.main.ledges || [true, true] }].concat((S.bodies || []).filter(b => !b.form || b.form === form).map(b => ({ x: mainX + b.dx, y: mainY - b.dy, w: b.w, h: 18, main: true, soft: false, depth: b.depth || STAGE_DEPTH, ledges: b.ledges || [true, true], track: b.track || 0, motion: b.motion || null, set: b.set, x0: mainX + b.dx, y0: mainY - b.dy })))
    .concat((S.plats || []).filter(q => !q.form || q.form === form).map(q => ({ x: mainX + q.dx, y: mainY - q.dy, w: q.w, h: 12, soft: true, slope: q.slope || 0, motion: q.motion || null, set: q.set, x0: mainX + q.dx, y0: mainY - q.dy }))).map((q, i) => (S.isles ? isleTo(Object.assign(q, { motion: { isle: true } }, i ? {} : { set: 0, x0: mainX, y0: mainY })) : q));
}
export function surfaceY(s, x) { return s.slope ? s.y + Math.max(0, Math.min(s.w, x - s.x)) * s.slope : s.y; }   // M2-STG-08b (exact name): a surface's height at x (flat: s.y)
>>>>>>> REPLACE

FILE: index.html
<<<<<<< SEARCH
import { Math } from './src/sim/exact.js';
=======
import { Math } from './src/sim/exact.js';
import { stagePlatforms, stageFormAt } from './src/sim/stage.js';
>>>>>>> REPLACE

<<<<<<< SEARCH
function getPlatforms() {
  const S = STAGES[currentStage] || STAGES.battlefield, mainW = S.main.w;   // M2-STG-00a: geometry from the stage data, no stage-name branches
  const mainX = (WORLD_W - mainW) / 2, mainY = WORLD_H * 0.68;
  const form = S.cycle ? arenaForm(matchFrames) : 'base'; stageForm = form;   // M2-STG-05c: only the current form's platforms
  return [{ x: mainX, y: mainY, w: mainW, h: 18, main: true, soft: false, depth: STAGE_DEPTH, ledges: S.main.ledges || [true, true] }].concat((S.bodies || []).filter(b => !b.form || b.form === form).map(b => ({ x: mainX + b.dx, y: mainY - b.dy, w: b.w, h: 18, main: true, soft: false, depth: b.depth || STAGE_DEPTH, ledges: b.ledges || [true, true], track: b.track || 0, motion: b.motion || null, set: b.set, x0: mainX + b.dx, y0: mainY - b.dy })))   // M2-STG-08c: S.bodies [{ dx, dy, w, depth, ledges }] = more solid bodies, offsets like plats
    .concat((S.plats || []).filter(q => !q.form || q.form === form).map(q => ({ x: mainX + q.dx, y: mainY - q.dy, w: q.w, h: 12, soft: true, slope: q.slope || 0, motion: q.motion || null, set: q.set, x0: mainX + q.dx, y0: mainY - q.dy }))).map((q, i) => (S.isles ? isleTo(Object.assign(q, { motion: { isle: true } }, i ? {} : { set: 0, x0: mainX, y0: mainY })) : q));   // M2-STG-00c: motion { ax, ay, period } around (x0, y0)
}
=======
function getPlatforms() { stageForm = stageFormAt(currentStage, matchFrames); return stagePlatforms(currentStage, matchFrames); } // M2-ENG-01ak: built in src/sim/stage.js; stageForm stays here
>>>>>>> REPLACE

<<<<<<< SEARCH
function isleTo(q) { const A = isleAt(STAGES.isles.isles, q.set, 0); q.x = q.x0 + A.dx; q.away = A.away; return q; }   // M2-STG-10 (exact name): puts a piece of the Floating Isles where a match begins; stepPlatforms takes it from there
=======
// M2-ENG-01ak: isleTo lives in src/sim/stage.js
>>>>>>> REPLACE
