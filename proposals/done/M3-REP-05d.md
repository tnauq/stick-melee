PROPOSAL: M3-REP-05d
Lane: Benjamin | After: none
Why: training has no KO% readout after a hit (training.lastMove shows kb but not the % that would KO from the victim's position). ROADMAP M3-REP-05 asks for the percent at which that hit would have KO'd.
Change: add a pure function koPct(victim, hit) that snapshots, restores a copy, applies the hit via setKB/meleeKB + applyDI path, steps until blast or timeout, binary-searches the starting percent. Call it from the training HUD after a hit and show "KO @ XX%". Use existing snapshot()/restore() so live state is untouched.
Data: Melee KO is when position exceeds blastZone after launch; use existing meleeKB (SmashWiki formula already in src/sim/hit.js). estimate: binary search 0-999 with 20 steps is enough (precision 1%).
Pitfall: do not mutate the live players or platforms; always restore after the sim. Do not run the full update loop (only the KB + position integration).
Done when: after a fixed hit (e.g. dmg 12, bkb 40, kbg 100, angle 45) from a fixed position (platform centre, y = surface - 40), the displayed KO% matches a harness-computed value within 2, and live match state is unchanged.
Edit sites: new helper near snapshot in index-13, training HUD draw in index-12; no overlap with open items.
<<<<<<< ANCHOR view/index-13.txt
function snapshot() {   // M4-DET-03a (exact name): the sim state as plain data (no presentation)
  const O = {
    players: players.map(p => { const { s, ...o } = p; return o; }),
    projectiles, items, platforms, stageForm, matchFrames, frame, slowmo, countdown, matchState, suddenDeathOn, suddenDeathMsgT,
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/src-sim-hit-01.txt
export function meleeKB(pct, dmg, bkb, kbg, weight = WEIGHT) {
  return (((pct / 10 + pct * dmg / 20) * (200 / (weight + 100)) * 1.4) + 18) * (kbg / 100) + bkb;
}
export function setKB(s, bkb, kbg, weight = WEIGHT) {
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-02.txt
function blastZone() {
  const m = platforms[0];
  const cx = m.x + m.w / 2;
  const b = STAGES[currentStage].blast;
>>>>>>> ANCHOR

# CI CHECK 2026-12-22T12:12:50-06:00 OK (3 anchors unique, M3-REP-05d is TODO)
# REVIEWED 2026-12-22T14:55:01-06:00 -> Backlog [READY] 240 (rewritten: koCalc(v, dir, dmg, dealt, bkb, angle, kbg, sk, wt) by driftPath (not snapshot / restore: running update() would emit sounds and credit stats), the launch frame's ground friction kx * 0.8 (measured: without it the model said 86% for a real 109% fsmash KO), KO_CALC_FRAMES 180 in src/data/training.js, training.lastMove.ko, the HUD text; test section 413 brackets the real KO at ko +- 6)
