ITEM: M2-STG-00e
CHANGELOG:
- Added stageView() helper returning stage camera or default VIEW
- getCamera and koEffects now use stageView() for per-stage camera bounds
- TODO: M2-STG-00e: section 284 TODO line passes; camera fits stage on every screen
- Deviation: none
<<<<<<< SEARCH
const VIEW = { x: 200, y: 120, w: 1200, h: 675 };
function getCamera() {
=======
const VIEW = { x: 200, y: 120, w: 1200, h: 675 };
function stageView() { return (STAGES[currentStage] && STAGES[currentStage].camera) || VIEW; }   // M2-STG-00e (exact name): the stage's camera bounds, default VIEW
function getCamera() {
>>>>>>> REPLACE
<<<<<<< SEARCH
  const s = Math.min(cssW / VIEW.w, cssH / VIEW.h);
  const ox = (cssW - VIEW.w * s) / 2 - VIEW.x * s;
  const oy = (cssH - VIEW.h * s) / 2 - VIEW.y * s;
=======
  const V = stageView(), s = Math.min(cssW / V.w, cssH / V.h);   // M2-STG-00e
  const ox = (cssW - V.w * s) / 2 - V.x * s;
  const oy = (cssH - V.h * s) / 2 - V.y * s;
>>>>>>> REPLACE
<<<<<<< SEARCH
function koEffects(p) {
  const x = Math.max(VIEW.x + 30, Math.min(VIEW.x + VIEW.w - 30, p.x));
  const y = Math.max(VIEW.y + 30, Math.min(VIEW.y + VIEW.h - 30, p.y));
  const ang = Math.atan2((VIEW.y + VIEW.h / 2) - y, (VIEW.x + VIEW.w / 2) - x);
=======
function koEffects(p) {
  const V = stageView(), x = Math.max(V.x + 30, Math.min(V.x + V.w - 30, p.x));   // M2-STG-00e
  const y = Math.max(V.y + 30, Math.min(V.y + V.h - 30, p.y));
  const ang = Math.atan2((V.y + V.h / 2) - y, (V.x + V.w / 2) - x);
>>>>>>> REPLACE
