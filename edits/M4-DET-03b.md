ITEM: M4-DET-03b
CHANGELOG:
- added SNAP_RING, snapRing, snapHead, copyInto, snapshotRing, restoreFrom above restartMatch for fast no-JSON snapshots
- TODO: M4-DET-03b: the fast snapshot ring passes (SNAP_RING 16, same state/hash after restore, 0 JSON, no aliasing, slot reuse, p95 <= 0.5x JSON)
- Deviation: none
<<<<<<< SEARCH
function restartMatch() {
=======
const SNAP_RING = 16;   // M4-DET-03b (exact): rollback snapshots kept
const snapRing = Array.from({ length: SNAP_RING }, () => ({}));   // M4-DET-03b (exact name): preallocated slots, reused
let snapHead = 0;
function copyInto(dst, src, skip) {   // M4-DET-03b (exact name)
  if (Array.isArray(src)) dst.length = src.length;
  for (const k in src) {
    if (k === skip) continue;
    const v = src[k];
    if (typeof v === 'function' || v === undefined) { delete dst[k]; continue; }
    if (v == null || typeof v !== 'object') { dst[k] = v; continue; }
    if (Array.isArray(v)) {
      dst[k] = copyInto(Array.isArray(dst[k]) ? dst[k] : [], v);
    } else {
      dst[k] = copyInto(dst[k] && typeof dst[k] === 'object' && !Array.isArray(dst[k]) ? dst[k] : {}, v);
    }
  }
  if (!Array.isArray(dst)) {
    for (const k of Object.keys(dst)) {
      if (k === skip) continue;
      if (!(k in src) && typeof dst[k] !== 'function') delete dst[k];
    }
  }
  return dst;
}
function snapshotRing() {   // M4-DET-03b (exact name)
  const i = snapHead, S = snapRing[i]; snapHead = (i + 1) % SNAP_RING;
  if (!S.players) S.players = [];
  S.players.length = players.length;
  for (let j = 0; j < players.length; j++) S.players[j] = copyInto(S.players[j] || {}, players[j], 's');
  S.projectiles = copyInto(S.projectiles || [], projectiles);
  S.items = copyInto(S.items || [], items);
  S.platforms = copyInto(S.platforms || [], platforms);
  S.training = copyInto(S.training || {}, training);
  S.inState = copyInto(S.inState || [], inState);
  S.stageForm = stageForm; S.matchFrames = matchFrames; S.frame = frame; S.slowmo = slowmo; S.countdown = countdown;
  S.matchState = matchState; S.suddenDeathOn = suddenDeathOn; S.suddenDeathMsgT = suddenDeathMsgT; S.itemLastF = itemLastF;
  if (!S.cpuRng) S.cpuRng = [];
  S.cpuRng.length = cpuRng.length;
  for (let j = 0; j < cpuRng.length; j++) S.cpuRng[j] = cpuRng[j].s;
  S.itemRng = itemRng.s;
  S.touchA = touch.attackQueued; S.touchB = touch.specialQueued;
  return i;
}
function restoreFrom(i) {   // M4-DET-03b (exact name)
  const S = snapRing[i];
  for (let j = 0; j < players.length; j++) { copyInto(players[j], S.players[j], 's'); setFighter(players[j], players[j].fighter); }
  copyInto(projectiles, S.projectiles);
  copyInto(items, S.items);
  copyInto(platforms, S.platforms);
  copyInto(training, S.training);
  for (let j = 0; j < inState.length; j++) copyInto(inState[j], S.inState[j]);
  stageForm = S.stageForm; matchFrames = S.matchFrames; frame = S.frame; slowmo = S.slowmo; countdown = S.countdown;
  matchState = S.matchState; suddenDeathOn = S.suddenDeathOn; suddenDeathMsgT = S.suddenDeathMsgT; itemLastF = S.itemLastF;
  for (let j = 0; j < cpuRng.length; j++) cpuRng[j].s = S.cpuRng[j];
  itemRng.s = S.itemRng;
  touch.attackQueued = S.touchA; touch.specialQueued = S.touchB;
  simEvents = []; hitEvents.length = 0;
}
function restartMatch() {
>>>>>>> REPLACE
