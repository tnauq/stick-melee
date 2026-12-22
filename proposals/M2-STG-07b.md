ITEM: M2-STG-07b
Why: After M2-STG-07a (three cars), a player falling between cars drops to bottom blast zone. ROADMAP M2-STG-07 requires the track below to scroll at 20 units/frame and carry touching players into left blast zone within 90 frames unless they jump. No track body exists yet. Track is one more solid body (M2-STG-08c supports bodies) with constant left velocity applied in stepPlatforms.
Change: Add to STAGES.traintop a track body (dx: -200, dy: -40, w: 1200, track: true) so getPlatforms includes it as solid. In stepPlatforms, for any body with track:true, force dx = -20 every frame (independent of matchFrames), then apply the carry to players/projectiles/items on it as already done for motion. Players on track move left; if they don't jump they hit left blast in ~90 frames from center.
Data: speed 20 units/frame (estimate from ROADMAP text "20 units per frame"; Melee Big Blue has similar conveyor). Track y offset -40 so below cars (mainY - (-40) wait dy positive up? wait dy above top, so dy negative for below). Estimate gap based on car positions.
Pitfall: Do not make track the main body (main remains middle car). Carrying must use existing onPlat path so standing works. Do not change soft plats motion. Track should not have ledges or be grabbable if possible, or document. Avoid infinite scroll by having finite w that covers the cars.
Done when: section 380 TODO passes: player on track moves left at 20/f, reaches left blast within 90 frames from typical position unless jumps; cars still solid; no regression on other stages' platforms.
Edit sites: src/data/stages.js (add track to traintop bodies after 07a lands), view/index-09.txt stepPlatforms (add track velocity case), possibly getPlatforms if filter needed.

ANCHOR view/index-01.txt:
function getPlatforms() {
  const S = STAGES[currentStage] || STAGES.battlefield, mainW = S.main.w;   // M2-STG-00a: geometry from the stage data, no stage-name branches
  const mainX = (WORLD_W - mainW) / 2, mainY = WORLD_H * 0.68;

ANCHOR view/index-09.txt:
function stepPlatforms() {   // M2-STG-00c (exact name): moving platforms, a pure function of matchFrames; carries the players standing on them
  if ((STAGES[currentStage] || {}).cycle && arenaForm(matchFrames) !== stageForm) { platforms = getPlatforms(); players.forEach(p => { p.onPlat = -1; }); }   // M2-STG-05c: a form change rebuilds the platform list; the ground check then drops anyone whose platform is gone
  platforms.forEach((q, i) => {
