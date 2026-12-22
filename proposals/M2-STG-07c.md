PROPOSAL: M2-STG-07c
Lane: Benjamin | After: M2-STG-07b
Why: After 07a/07b land the three static cars, they never move. ROADMAP M2-STG-07 asks for cars that change order every 25 s. stepPlatforms already carries players standing on a moving platform via q.motion; solid bodies need the same. A player hanging on a moving car's ledge (p.ledgeBody) must stay attached as the body (and thus its edgeX) moves.
Change: Add a motion key to solid bodies in STAGES.traintop (period 1500 updates = 25 s, ax large enough to swap order). In stepPlatforms, after the existing soft-platform motion block, apply the same nx/ny/dx/dy update to solid bodies that have motion, then carry any player with onPlat === that index (already done for soft) and, for any player with ledge && ledgeBody === that index, add dx to p.x (ledge y stays relative). getPlatforms builds the bodies with motion copied from the stage data.
Data: 25 s = 1500 updates at 60 Hz (estimate from ROADMAP timing). Motion amplitude estimate: enough to fully swap the three cars (e.g. ax = 400, period 1500). Melee Big Blue has moving platforms but no exact numbers found; estimate.
Pitfall: Do not rebuild platforms every frame (only motion updates x/y in place). A form-change style rebuild would drop the ledge; just move the existing body. Soft platforms keep their existing motion path. p.onPlat is set for solid bodies the same as soft.
Done when: after 1500 updates the three cars have swapped horizontal order; a player standing on a car is carried with it (x changes by the body's dx); a player hanging on its ledge has x moved by the same dx and remains in ledge; the body stays main:true. Golden or measured positions at frame 0 / 750 / 1500.
Edit sites: src/data/stages.js (traintop bodies), getPlatforms (copy motion), stepPlatforms (solid motion + ledge carry). No overlap with open items (08e is roll/walltech, 01ag is constants).
<<<<<<< ANCHOR view/src-data-stages-01.txt
export const STAGES = {
  battlefield: { name: 'Battlefield', blast: [-224, 224, 200, -108.8], main: { w: 720 }, spawns: [-180, 180, -90, 90], plats: [{ dx: 172.27, dy: 108.45, w: 157.8 }, { dx: 382.93, dy: 172.27, w: 157.8 }, { dx: 593.07, dy: 108.45, w: 157.8 }] },
  fd: { name: 'Final Destination', blast: [-246, 246, 188, -140], main: { w: 900 }, spawns: [-200, 200, -100, 100] },
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-09.txt
function stepPlatforms() {   // M2-STG-00c (exact name): moving platforms, a pure function of matchFrames; carries the players standing on them
  if ((STAGES[currentStage] || {}).cycle && arenaForm(matchFrames) !== stageForm) { platforms = getPlatforms(); players.forEach(p => { p.onPlat = -1; }); }   // M2-STG-05c: a form change rebuilds the platform list; the ground check then drops anyone whose platform is gone
  platforms.forEach((q, i) => {
    if (!q.motion) return;
>>>>>>> ANCHOR
