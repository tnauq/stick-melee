PROPOSAL: M2-ENG-01ac
Lane: Benjamin | After: M2-ENG-01ab
Why: section 361 approach for stage geometry: surfaceY, blastZone, stageView, getPlatforms, arenaForm read only arguments and src/data names (currentStage, matchFrames, platforms, cssW etc. to check), no sim mutation. ROADMAP M2-ENG-01 part ac: second sim module src/sim/stage.js pure, loaded alone.
Change: extract pure helpers to src/sim/stage.js (import from ../data/stages.js, ../data/const.js); replace in index.html with imports and comment stubs. Start with surfaceY(s, x), then blastZone, stageView, getPlatforms (filter form), arenaForm. At most 8 blocks. Copy lines exactly from view/index-01.txt.
Data: no new numbers; reuse existing stage data and MELEE_SCALE.
Pitfall: any function that reads mutable global (platforms live array, currentStage if mutated) or calls non-pure must stay in index.html; test loads module alone.
Done when: module exports the helpers, index.html imports them, no declarations left, golden match on pure load, 600-update match finite, stage sections pass.
Edit sites: view/index-01.txt surfaceY / blastZone / getPlatforms / arenaForm / stageView; no overlap with open 01z/01aa/01o.
<<<<<<< ANCHOR view/index-01.txt
function surfaceY(s, x) { return s.slope ? s.y + Math.max(0, Math.min(s.w, x - s.x)) * s.slope : s.y; }   // M2-STG-08b (exact name): a surface's height at x (flat: s.y)
function blastZone() {
  const m = platforms[0];
  const cx = m.x + m.w / 2;
  const b = STAGES[currentStage].blast;
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-01.txt
function stageView() { return (STAGES[currentStage] && STAGES[currentStage].camera) || VIEW; }   // M2-STG-00e (exact name): the stage's camera bounds, default VIEW
function getPlatforms() {
  const S = STAGES[currentStage] || STAGES.battlefield, mainW = S.main.w;   // M2-STG-00a: geometry from the stage data, no stage-name branches
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-01.txt
function arenaForm(mf) { const C = STAGES.arena.cycle, per = C.base + C.form, t = mf % per; return t < C.base ? 'base' : C.forms[Math.floor(mf / per) % C.forms.length]; }   // M2-STG-05b (exact name): the active form, a pure function of matchFrames
>>>>>>> ANCHOR
