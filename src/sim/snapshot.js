// The whole match as plain data, kept, put back and hashed: replays, savestates and online play stand on it.
import { Math } from './exact.js';
import { SNAP_RING } from '../data/const.js';
import { countdown, countdownTo, cpuRng, frame, frameTo, hitEvents, inState, itemLastF, itemLastFTo, itemRng, items, itemsTo, matchFrames, matchFramesTo, matchState, matchStateTo, platforms, platformsTo, players, projectiles, projectilesTo, rules, rulesTo, setFighter, simEventsTo, slowmo, slowmoTo, solo, stageForm, stageFormTo, suddenDeathMsgT, suddenDeathMsgTTo, suddenDeathOn, suddenDeathOnTo, touch, training, winSide, winSideTo } from './world.js';

export function snapshot() {   // M4-DET-03a (exact name): the sim state as plain data (no presentation)
  const O = {
    players: players.map(p => { const { s, ...o } = p; return o; }),
    projectiles, items, platforms, stageForm, matchFrames, frame, slowmo, countdown, matchState, suddenDeathOn, suddenDeathMsgT,
    cpuRng: cpuRng.map(r => r.s),
    itemRng: itemRng.s,
    itemLastF, training, inState, rules, winSide,
    touchQ: [touch.attackQueued, touch.specialQueued]
  };
  if (solo) O.solo = solo.S;
  return JSON.parse(JSON.stringify(O));
}
export function restore(snap) {   // M4-DET-03a (exact name): sets the sim back to a snapshot
  const S = JSON.parse(JSON.stringify(snap));
  players.forEach((p, i) => { for (const k of Object.keys(p)) delete p[k]; Object.assign(p, S.players[i]); setFighter(p, p.fighter); });
  projectilesTo(S.projectiles); itemsTo(S.items); platformsTo(S.platforms); stageFormTo(S.stageForm);
  matchFramesTo(S.matchFrames); frameTo(S.frame); slowmoTo(S.slowmo); countdownTo(S.countdown); matchStateTo(S.matchState); suddenDeathOnTo(S.suddenDeathOn); suddenDeathMsgTTo(S.suddenDeathMsgT); itemLastFTo(S.itemLastF);
  if (S.rules) rulesTo(S.rules); winSideTo(S.winSide === undefined ? null : S.winSide);   // M4-DET-03c
  S.cpuRng.forEach((v, i) => { cpuRng[i].s = v; }); itemRng.s = S.itemRng;
  Object.assign(training, S.training); S.inState.forEach((o, i) => Object.assign(inState[i], o));
  touch.attackQueued = S.touchQ[0]; touch.specialQueued = S.touchQ[1];
  simEventsTo([]); hitEvents.length = 0; if (solo && S.solo) solo.S = S.solo;
}
const snapRing = Array.from({ length: SNAP_RING }, () => ({}));   // M4-DET-03b (exact name): preallocated slots, reused
let snapHead = 0;
function copyInto(dst, src, skip) {   // M4-DET-03b (exact name): dst becomes a copy of src, down to the last list, in the objects it has already; functions and empty places are left out
  const other = (d, v) => (d && typeof d === 'object' && Array.isArray(d) === Array.isArray(v) ? d : Array.isArray(v) ? [] : {});
  if (Array.isArray(src)) { const n = src.length; if (dst.length !== n) dst.length = n; for (let i = 0; i < n; i++) { const v = src[i], t = typeof v; if (v === null || (t !== 'object' && t !== 'function' && t !== 'undefined')) dst[i] = v; else if (t === 'object') dst[i] = copyInto(other(dst[i], v), v); else delete dst[i]; } return dst; }
  let n = 0, m = 0; for (const k in src) { if (k === skip) continue; const v = src[k], t = typeof v; if (v === null || (t !== 'object' && t !== 'function' && t !== 'undefined')) { dst[k] = v; n++; } else if (t === 'object') { dst[k] = copyInto(other(dst[k], v), v); n++; } else delete dst[k]; }
  for (const k in dst) if (k !== skip) m++; if (m !== n) for (const k of Object.keys(dst)) if (k !== skip && !(k in src) && typeof dst[k] !== 'function') delete dst[k];   // as many names as before = the same names
  return dst;
}
function copyPlayer(dst, src, was) {   // the same for a player's hundred values; was = the names it wrote into dst the last time (null = never); returns the names
  const K = Object.keys(src), n = K.length; let same = !!was && was.length === n;
  for (let i = 0; i < n; i++) { const k = K[i]; if (same && was[i] !== k) same = false; if (k === 's') continue; const v = src[k], t = typeof v; if (v === null || (t !== 'object' && t !== 'function' && t !== 'undefined')) dst[k] = v; else if (t === 'object') { const d = dst[k]; dst[k] = copyInto(d && typeof d === 'object' && Array.isArray(d) === Array.isArray(v) ? d : Array.isArray(v) ? [] : {}, v); } else delete dst[k]; }
  if (!same) for (const k of Object.keys(dst)) if (k !== 's' && !(k in src) && typeof dst[k] !== 'function') delete dst[k]; return K;
}
export function snapshotRing(at = snapHead) {   // M4-DET-03b (exact name)
  const i = at, S = snapRing[i]; snapHead = (i + 1) % SNAP_RING;
  if (!S.players) S.players = [];
  if (!S.names) S.names = []; S.players.length = S.names.length = players.length;
  for (let j = 0; j < players.length; j++) { const old = S.players[j]; if (!old) S.players[j] = {}; S.names[j] = copyPlayer(S.players[j], players[j], old ? S.names[j] : null); }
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
  S.rules = rules; S.winSide = winSide; S.solo = solo ? copyInto(S.solo && typeof S.solo === 'object' ? S.solo : {}, solo.S) : null;   // M4-DET-03c: the sim replaces rules, never changes it in place; solo.S is copied
  return i;
}
export function restoreFrom(i) {   // M4-DET-03b (exact name)
  const S = snapRing[i];
  for (let j = 0; j < players.length; j++) { copyInto(players[j], S.players[j], 's'); setFighter(players[j], players[j].fighter); }
  copyInto(projectiles, S.projectiles);
  copyInto(items, S.items);
  copyInto(platforms, S.platforms);
  copyInto(training, S.training);
  for (let j = 0; j < inState.length; j++) copyInto(inState[j], S.inState[j]);
  stageFormTo(S.stageForm); matchFramesTo(S.matchFrames); frameTo(S.frame); slowmoTo(S.slowmo); countdownTo(S.countdown);
  matchStateTo(S.matchState); suddenDeathOnTo(S.suddenDeathOn); suddenDeathMsgTTo(S.suddenDeathMsgT); itemLastFTo(S.itemLastF);
  for (let j = 0; j < cpuRng.length; j++) cpuRng[j].s = S.cpuRng[j];
  itemRng.s = S.itemRng;
  touch.attackQueued = S.touchA; touch.specialQueued = S.touchB;
  rulesTo(S.rules || rules); winSideTo(S.winSide === undefined ? null : S.winSide); if (solo && S.solo) copyInto(solo.S, S.solo);   // M4-DET-03c
  simEventsTo([]); hitEvents.length = 0;
}
const HASH_F64 = new Float64Array(1), HASH_U32 = new Uint32Array(HASH_F64.buffer);   // M4-DET-07a: a number's bits, no allocation per call
let hashH = 0;
function hashW(w) { hashH = Math.imul(hashH ^ w, 16777619) >>> 0; }
function hashVal(v, skip) {
  if (typeof v === 'number') {
    if (!Number.isFinite(v)) hashW(5);
    else { hashW(1); HASH_F64[0] = v === 0 ? 0 : v; hashW(HASH_U32[0]); hashW(HASH_U32[1]); }
  } else if (typeof v === 'string') { hashW(2); hashW(v.length); for (let i = 0; i < v.length; i++) hashW(v.charCodeAt(i)); }
  else if (v === true) hashW(3);
  else if (v === false) hashW(4);
  else if (v === null) hashW(5);
  else if (Array.isArray(v)) { hashW(6); hashW(v.length); for (const e of v) e === undefined || typeof e === 'function' ? hashW(5) : hashVal(e); }
  else if (v && typeof v === 'object') {
    hashW(7);
    for (const k in v) if (k !== skip && v[k] !== undefined && typeof v[k] !== 'function') { hashVal(k); hashVal(v[k]); }
    hashW(8);
  }
}
export function stateHash() {
  hashH = 2166136261;
  hashW(6); hashW(players.length);
  for (const p of players) hashVal(p, 's');
  hashVal(projectiles); hashVal(items); hashVal(platforms);
  hashVal(stageForm); hashVal(matchFrames); hashVal(frame); hashVal(slowmo); hashVal(countdown); hashVal(matchState); hashVal(suddenDeathOn); hashVal(suddenDeathMsgT);
  hashW(6); hashW(cpuRng.length);
  for (const r of cpuRng) hashVal(r.s);
  hashVal(itemRng.s); hashVal(itemLastF); hashVal(training); hashVal(inState); hashVal(touch.attackQueued); hashVal(touch.specialQueued);
  hashVal(rules); hashVal(winSide); hashVal(solo ? solo.S : null);
  return hashH;
}
