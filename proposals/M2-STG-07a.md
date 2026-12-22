PROPOSAL: M2-STG-07a
Lane: Lucas | After: M2-STG-08c
Why: Train Top (ROADMAP M2-STG-07) has no STAGES.traintop entry. Need layout with two solid cars using the bodies format that M2-STG-08c will introduce.
Change: Add to STAGES in src/data/stages.js (or index if not yet moved): traintop: { name: 'Train Top', blast: [-224, 224, 200, -108], main: { w: 800, ledges: [true, true] }, spawns: [{-200, 0}, {200, 0}], bodies: [{ dx: -300, dy: 0, w: 200, depth: 40, ledges: [false, false] }, { dx: 100, dy: 0, w: 200, depth: 40, ledges: [false, false] }] }. Numbers are estimate based on Battlefield scaled to fit train cars; no direct Melee counterpart (list for GDD deviations). Cars move in part b.
Data: estimate (Battlefield main ~ similar width; car size visual estimate for Stick Arena style).
Pitfall: bodies must match the exact format getPlatforms expects after 08c (dx, dy, w, depth, ledges); do not hardcode platforms outside the data table.
Done when: stage selectable from menu, getPlatforms returns the main + two solid car bodies, blast zones match, no NaN positions.
Edit sites: src/data/stages.js (STAGES object) and any stage list; after 08c so getPlatforms handles bodies.
<<<<<<< ANCHOR view/src-data-stages-01.txt
export const STAGES = {
  battlefield: {
    name: 'Battlefield',
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-01.txt
const STAGE_KEYS = Object.keys(STAGES);
let currentStage = 'battlefield';
>>>>>>> ANCHOR
