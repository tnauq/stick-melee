ITEM: M4-DET-03a
CHANGELOG:
- Add snapshot() and restore(snap) for full sim state capture/restore (no presentation)
- TODO: M4-DET-03a: snapshot at 600, restores match hash, matchFrames, same player objects
- Deviation: none
<<<<<<< SEARCH
function restartMatch() {
=======
function snapshot() {   // M4-DET-03a (exact name): the sim state as plain data (no presentation)
  const O = {
    players: players.map(p => { const { s, ...o } = p; return o; }),
    projectiles, items, platforms, stageForm, matchFrames, frame, slowmo, countdown, matchState, suddenDeathOn, suddenDeathMsgT,
    cpuRng: cpuRng.map(r => r.s),
    itemRng: itemRng.s,
    itemLastF, training, inState,
    touchQ: [touch.attackQueued, touch.specialQueued]
  };
  return JSON.parse(JSON.stringify(O));
}
function restore(snap) {   // M4-DET-03a (exact name): sets the sim back to a snapshot
  const S = JSON.parse(JSON.stringify(snap));
  players.forEach((p, i) => { for (const k of Object.keys(p)) delete p[k]; Object.assign(p, S.players[i]); setFighter(p, p.fighter); });
  projectiles = S.projectiles; items = S.items; platforms = S.platforms; stageForm = S.stageForm;
  matchFrames = S.matchFrames; frame = S.frame; slowmo = S.slowmo; countdown = S.countdown; matchState = S.matchState; suddenDeathOn = S.suddenDeathOn; suddenDeathMsgT = S.suddenDeathMsgT; itemLastF = S.itemLastF;
  S.cpuRng.forEach((v, i) => { cpuRng[i].s = v; }); itemRng.s = S.itemRng;
  Object.assign(training, S.training); S.inState.forEach((o, i) => Object.assign(inState[i], o));
  touch.attackQueued = S.touchQ[0]; touch.specialQueued = S.touchQ[1];
  simEvents = []; hitEvents.length = 0;
}
function restartMatch() {
>>>>>>> REPLACE
