PROPOSAL: M2-ENG-01ar
Lane: Lucas | After: M2-ENG-01ak
Why: surfaceY is still inline in index.html (view/index-13.txt stepPlatforms). After getPlatforms moves, remaining stage helpers should join src/sim/stage.js.
Change: Move function surfaceY to src/sim/stage.js, export it, import in index.html, replace declaration with comment.
Data: estimate, pure function of platforms.
Pitfall: list every call site of surfaceY.
Done when: surfaceY is in the module, all callers use the import, no declaration in index.html.
Edit sites: surfaceY definition and calls in view/index-13.txt, import in view/index-01.txt.
<<<<<<< ANCHOR view/index-13.txt
function stepPlatforms() {
  // M2-STG-00c: moving platforms
>>>>>>> ANCHOR
