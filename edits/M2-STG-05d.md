ITEM: M2-STG-05d
CHANGELOG:
- Added STAGES.arena.bodies rock form solid block (dx 120, dy 90, w 140, depth 90, no ledges)
- Filtered S.bodies by form in getPlatforms so only matching form bodies appear
- TODO: M2-STG-05d: rock form has the solid body, walls stop walkers, stands at 90, disappears with form
- Deviation: none
FILE: src/data/stages.js
<<<<<<< SEARCH
STAGES.arena.cycle = { base: 3600, form: 1800, warn: 180, forms: ['fire', 'grass', 'rock', 'water'] };   // M2-STG-05b: transformation clock (estimate, GDD deviations)
=======
STAGES.arena.cycle = { base: 3600, form: 1800, warn: 180, forms: ['fire', 'grass', 'rock', 'water'] };   // M2-STG-05b: transformation clock (estimate, GDD deviations)
STAGES.arena.bodies = [{ dx: 120, dy: 90, w: 140, depth: 90, ledges: [false, false], form: 'rock' }]; // M2-STG-05d: the rock form's rock, a solid block standing on the main body (walls on both sides, no ledges; estimate, GDD deviations)
>>>>>>> REPLACE
FILE: index.html
<<<<<<< SEARCH
  return [{ x: mainX, y: mainY, w: mainW, h: 18, main: true, soft: false, depth: STAGE_DEPTH, ledges: S.main.ledges || [true, true] }].concat((S.bodies || []).map(b => ({ x: mainX + b.dx, y: mainY - b.dy, w: b.w, h: 18, main: true, soft: false, depth: b.depth || STAGE_DEPTH, ledges: b.ledges || [true, true], track: b.track || 0, motion: b.motion || null, set: b.set, x0: mainX + b.dx, y0: mainY - b.dy })))   // M2-STG-08c: S.bodies [{ dx, dy, w, depth, ledges }] = more solid bodies, offsets like plats
=======
  return [{ x: mainX, y: mainY, w: mainW, h: 18, main: true, soft: false, depth: STAGE_DEPTH, ledges: S.main.ledges || [true, true] }].concat((S.bodies || []).filter(b => !b.form || b.form === form).map(b => ({ x: mainX + b.dx, y: mainY - b.dy, w: b.w, h: 18, main: true, soft: false, depth: b.depth || STAGE_DEPTH, ledges: b.ledges || [true, true], track: b.track || 0, motion: b.motion || null, set: b.set, x0: mainX + b.dx, y0: mainY - b.dy })))   // M2-STG-08c: S.bodies [{ dx, dy, w, depth, ledges }] = more solid bodies, offsets like plats
>>>>>>> REPLACE
