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
