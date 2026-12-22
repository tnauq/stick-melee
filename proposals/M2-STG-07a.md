PROPOSAL: M2-STG-07a
Lane: Lucas | After: M2-STG-08c
Why: section for Train Top (ROADMAP M2-STG-07): no STAGES.traintop entry with solid car bodies; getPlatforms already appends S.bodies after M2-STG-08c. Two solid cars as extra main bodies using the bodies format.
Change: add STAGES.traintop = { name: 'Train Top', main: { w: 800, ledges: [true, true] }, blast: [-2.5, 2.5, 1.8, -1.2], spawns: [0.3, 0.7], bodies: [{ dx: -220, dy: 0, w: 180, depth: 40, ledges: [true, false] }, { dx: 220, dy: 0, w: 180, depth: 40, ledges: [false, true] }] } (estimate; cars as solid platforms beside main).
Data: estimate from typical platform sizes; Melee has no exact Train Top counterpart (list for GDD deviations). blast similar to battlefield scaled.
Pitfall: do not move cars yet (part b); use exact bodies format from 08c; quote getPlatforms line that appends S.bodies.
Done when: getPlatforms() on traintop returns 3 solid bodies (main + 2 cars); players stand on cars, ledges work on outer edges; blast zones match; no motion.
Edit sites: src/data/stages.js STAGES object (add key); getPlatforms already handles bodies. No overlap with open items.
<<<<<<< ANCHOR view/index-01.txt
  return [{ x: mainX, y: mainY, w: mainW, h: 18, main: true, soft: false, depth: STAGE_DEPTH, ledges: S.main.ledges || [true, true] }].concat((S.bodies || []).map(b => ({ x: mainX + b.dx, y: mainY - b.dy, w: b.w, h: 18, main: true, soft: false, depth: b.depth || STAGE_DEPTH, ledges: b.ledges || [true, true] })))   // M2-STG-08c: S.bodies [{ dx, dy, w, depth, ledges }] = more solid bodies, offsets like plats
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/src-data-stages-01.txt
export const STAGES = {
  battlefield: { name: 'Battlefield', main: { w: 960, ledges: [true, true] }, blast: [-2.24, 2.24, 2.0, -1.088], spawns: [0.3, 0.7], plats: [{ dx: -200, dy: 120, w: 160 }, { dx: 0, dy: 180, w: 160 }, { dx: 200, dy: 120, w: 160 }] },
>>>>>>> ANCHOR
