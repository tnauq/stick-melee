ITEM: M4-DET-03c
CHANGELOG:
- snapshots carry rules, winSide and solo.S through both snapshot/restore and ring paths
- TODO: M4-DET-03c: ring solo back false / false, rules / winSide back false through both paths
- Deviation: none
<<<<<<< SEARCH
    itemLastF, training, inState,
    touchQ: [touch.attackQueued, touch.specialQueued]
=======
    itemLastF, training, inState, rules, winSide,
    touchQ: [touch.attackQueued, touch.specialQueued]
>>>>>>> REPLACE
<<<<<<< SEARCH
  matchFrames = S.matchFrames; frame = S.frame; slowmo = S.slowmo; countdown = S.countdown; matchState = S.matchState; suddenDeathOn = S.suddenDeathOn; suddenDeathMsgT = S.suddenDeathMsgT; itemLastF = S.itemLastF;
  S.cpuRng.forEach((v, i) => { cpuRng[i].s = v; }); itemRng.s = S.itemRng;
=======
  matchFrames = S.matchFrames; frame = S.frame; slowmo = S.slowmo; countdown = S.countdown; matchState = S.matchState; suddenDeathOn = S.suddenDeathOn; suddenDeathMsgT = S.suddenDeathMsgT; itemLastF = S.itemLastF;
  if (S.rules) rules = S.rules; winSide = S.winSide === undefined ? null : S.winSide;   // M4-DET-03c
  S.cpuRng.forEach((v, i) => { cpuRng[i].s = v; }); itemRng.s = S.itemRng;
>>>>>>> REPLACE
<<<<<<< SEARCH
  S.touchA = touch.attackQueued; S.touchB = touch.specialQueued;
  return i;
=======
  S.touchA = touch.attackQueued; S.touchB = touch.specialQueued;
  S.rules = rules; S.winSide = winSide; S.solo = solo ? copyInto(S.solo && typeof S.solo === 'object' ? S.solo : {}, solo.S) : null;   // M4-DET-03c: the sim replaces rules, never changes it in place; solo.S is copied
  return i;
>>>>>>> REPLACE
<<<<<<< SEARCH
  touch.attackQueued = S.touchA; touch.specialQueued = S.touchB;
  simEvents = []; hitEvents.length = 0;
=======
  touch.attackQueued = S.touchA; touch.specialQueued = S.touchB;
  rules = S.rules || rules; winSide = S.winSide === undefined ? null : S.winSide; if (solo && S.solo) copyInto(solo.S, S.solo);   // M4-DET-03c
  simEvents = []; hitEvents.length = 0;
>>>>>>> REPLACE
