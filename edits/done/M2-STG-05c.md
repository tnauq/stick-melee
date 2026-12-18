ITEM: M2-STG-05c
CHANGELOG:
- Arena Shift platforms now have form tags; getPlatforms filters by arenaForm; stepPlatforms rebuilds on form change.
- TODO: M2-STG-05c: TODO line passes (section 307).
- Deviation: none
<<<<<<< SEARCH
plats: [{ dx: 172.27, dy: 108.45, w: 157.8 }, { dx: 593.07, dy: 108.45, w: 157.8 }] };
=======
plats: [{ dx: 172.27, dy: 108.45, w: 157.8, form: 'base' }, { dx: 593.07, dy: 108.45, w: 157.8, form: 'base' }, { dx: 120, dy: 170, w: 130, form: 'fire' }, { dx: 640, dy: 100, w: 180, form: 'fire' }, { dx: 110, dy: 140, w: 170, form: 'grass' }, { dx: 520, dy: 90, w: 120, form: 'grass' }, { dx: 660, dy: 180, w: 120, form: 'grass' }, { dx: 100, dy: 210, w: 120, form: 'rock' }, { dx: 680, dy: 120, w: 150, form: 'rock' }, { dx: 130, dy: 110, w: 140, form: 'water' }, { dx: 630, dy: 150, w: 170, form: 'water' }] };
>>>>>>> REPLACE
<<<<<<< SEARCH
function getPlatforms() {
=======
let stageForm = 'base';   // M2-STG-05c (exact name): the form the current platform list was built for
function getPlatforms() {
>>>>>>> REPLACE
<<<<<<< SEARCH
  const mainX = (WORLD_W - mainW) / 2, mainY = WORLD_H * 0.68;
=======
  const mainX = (WORLD_W - mainW) / 2, mainY = WORLD_H * 0.68;
  const form = S.cycle ? arenaForm(matchFrames) : 'base'; stageForm = form;   // M2-STG-05c: only the current form's platforms
>>>>>>> REPLACE
<<<<<<< SEARCH
    .concat((S.plats || []).map(q => ({
=======
    .concat((S.plats || []).filter(q => !q.form || q.form === form).map(q => ({
>>>>>>> REPLACE
<<<<<<< SEARCH
function stepPlatforms() {   // M2-STG-00c (exact name): moving platforms, a pure function of matchFrames; carries the players standing on them
=======
function stepPlatforms() {   // M2-STG-00c (exact name): moving platforms, a pure function of matchFrames; carries the players standing on them
  if ((STAGES[currentStage] || {}).cycle && arenaForm(matchFrames) !== stageForm) { platforms = getPlatforms(); players.forEach(p => { p.onPlat = -1; }); }   // M2-STG-05c: a form change rebuilds the platform list; the ground check then drops anyone whose platform is gone
>>>>>>> REPLACE
