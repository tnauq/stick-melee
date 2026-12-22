PROPOSAL: M2-ENG-01ac
Lane: Benjamin | After: M2-ENG-01ab
Why: stage geometry helpers surfaceY, blastZone, stageView, getPlatforms, arenaForm still inline; they read only args and src/data names (currentStage, matchFrames, STAGES, WORLD_W, etc.) and can move to src/sim/stage.js for pure-module loading in tests.
Change: create src/sim/stage.js with export function surfaceY(s, x), blastZone(), stageView(), getPlatforms(), arenaForm(mf), arenaWarn(mf); move the bodies verbatim; update import in index.html; replace originals with comment stubs. At most 8 blocks. Test loads module alone with fixed inputs.
Data: no new numbers; geometry from existing STAGES data.
Pitfall: do not move any helper that closes over live state like platforms or cssW; list globals each reads and leave those out. Keep surfaceY pure.
Done when: module exports the 5 functions; golden on fixed input matches current behavior; section for pure stage geometry passes; no test-only code.
Edit sites: view/index-01.txt (surfaceY, getPlatforms, arenaForm, blastZone, stageView definitions and the module import line). No overlap with open items.
<<<<<<< ANCHOR view/index-01.txt
function surfaceY(s, x) { return s.slope ? s.y + Math.max(0, Math.min(s.w, x - s.x)) * s.slope : s.y; }   // M2-STG-08b (exact name): a surface's height at x (flat: s.y)
function getPlatforms() {
  const S = STAGES[currentStage] || STAGES.battlefield, mainW = S.main.w;   // M2-STG-00a: geometry from the stage data, no stage-name branches
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-01.txt
function blastZone() {
  const m = platforms[0];
  const cx = m.x + m.w / 2;
  const b = STAGES[currentStage].blast;
>>>>>>> ANCHOR
