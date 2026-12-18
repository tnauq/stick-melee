ITEM: M2-STG-05b
CHANGELOG:
- Added STAGES.arena.cycle timing (base 3600, form 1800, warn 180) and pure arenaForm/arenaWarn functions of matchFrames
- Added tremor shake = Math.max(shake, 2) when arenaWarn during arena stage in simStep
- TODO: M2-STG-05b: section 301 passes (cycle present, forms cycle, warn triggers shake)
- Deviation: none
<<<<<<< SEARCH
let currentStage = 'battlefield';
=======
let currentStage = 'battlefield';
STAGES.arena.cycle = { base: 3600, form: 1800, warn: 180, forms: ['fire', 'grass', 'rock', 'water'] };   // M2-STG-05b: transformation clock (estimate, GDD deviations)
function arenaForm(mf) { const C = STAGES.arena.cycle, per = C.base + C.form, t = mf % per; return t < C.base ? 'base' : C.forms[Math.floor(mf / per) % C.forms.length]; }   // M2-STG-05b (exact name): the active form, a pure function of matchFrames
function arenaWarn(mf) { const C = STAGES.arena.cycle, per = C.base + C.form, t = mf % per; return (t >= C.base - C.warn && t < C.base) || t >= per - C.warn; }   // M2-STG-05b (exact name): true in the warn updates before each change
>>>>>>> REPLACE
<<<<<<< SEARCH
  stepPlatforms();   // M2-STG-00c: once per sim update, before the players step
=======
  stepPlatforms();   // M2-STG-00c: once per sim update, before the players step
  if (currentStage === 'arena' && arenaWarn(matchFrames)) shake = Math.max(shake, 2);   // M2-STG-05b: the tremor before a transformation (geometry = parts c-d)
>>>>>>> REPLACE
