PROPOSAL: M2-ENG-01ak
Lane: Lucas | After: none
Why: getPlatforms with live inputs as arguments, getPlatforms(stageKey, mf), moved into src/sim/stage.js.
Change: Move function, update call sites.
Data: estimate.
Pitfall: list every call site.
Done when: all call sites updated, function in module.
Edit sites: getPlatforms in view/index-02.txt, calls.
<<<<<<< ANCHOR view/index-02.txt
function getPlatforms() {
  const S = STAGES[currentStage] || STAGES.battlefield, mainW = S.main.w;
>>>>>>> ANCHOR

# CI CHECK 2026-12-23T06:29:19-06:00 OK (1 anchors unique, M2-ENG-01ak is TODO)
# REVIEWED 2026-12-23T14:50:00-06:00 -> item 247 (Benjamin, After M2-STG-07d) (rewritten by the reviewer: the draft had no SEARCH / REPLACE blocks and no measurement. Design: src/sim/stage.js exports stageFormAt(key, mf), stagePlatforms(key, mf) and isleTo(q), pure in their arguments; getPlatforms() stays in index.html as one line, so its 5 callers do not change; section 472 compares every stage's platform list at 7 matchFrames with a golden)
