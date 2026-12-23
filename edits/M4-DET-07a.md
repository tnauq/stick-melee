ITEM: M4-DET-07a
CHANGELOG:
- Added stateHash() with FNV-1a over sim fields in snapshot order, no JSON
- TODO: M4-DET-07a: TODO line passes (unsigned 32-bit, 0 JSON, state unchanged, equal on same inputs, sensitive to rules/winSide/solo.S, not -0/p.s, median <=1.5x snapshot)
- Deviation: none
<<<<<<< SEARCH
function restartMatch() {
=======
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
function stateHash() {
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
function restartMatch() {
>>>>>>> REPLACE
