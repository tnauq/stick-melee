ITEM: M2-ENG-01ak
Why: getPlatforms is still defined in index.html and takes no arguments, but needs to be pure getPlatforms(stageKey, mf) in src/sim/stage.js so live stageForm and matchFrames are passed explicitly. Call sites still use the old form.
Change: Move the function body into src/sim/stage.js as export function getPlatforms(stageKey, mf). Update every call site in index.html to pass currentStage and matchFrames. Keep stageForm assignment in the caller.
Data: estimate from current getPlatforms logic (STAGES[stageKey], form from arenaForm(mf) or similar).
Pitfall: do not change the returned platform objects' shape; 07b/07c/05d already edit the return line, so quote the post-edit version.
Done when: getPlatforms is imported from stage.js, all calls pass (stageKey, mf), section for M2-ENG-01ak TODO-PASS, no breakage in stage tests.
Edit sites: src/sim/stage.js (add export), index.html (import + replace calls + stub old def).
ANCHOR from view/src-sim-stage-01.txt:
export function surfaceY(s, x) { return s.slope ? s.y + Math.max(0, Math.min(s.w, x - s.x)) * s.slope : s.y; }   // M2-STG-08b (exact name): a surface's height at x (flat: s.y)

ANCHOR from view/index-02.txt:
function getPlatforms() {
  const S = STAGES[currentStage] || STAGES.battlefield, mainW = S.main.w;   // M2-STG-00a: geometry from the stage data, no stage-name branches
