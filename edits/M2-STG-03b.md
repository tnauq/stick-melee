ITEM: M2-STG-03b
CHANGELOG:
- Added wind data to Dream Fields stage and stepWind that pushes live players during wind windows when settings.hazards is true
- TODO: M2-STG-03b: wind data present, hazards off by default, on: +1.2/-1.2 on 480 updates of 2500, battlefield unaffected
- Deviation: none
<<<<<<< SEARCH
STAGES.dreamfields = { name: 'Dream Fields', blast: [-255, 255, 250, -123], main: { w: 812.8 }, spawns: [-162, 162, -81, 81], plats: [{ dx: 84, dy: 131, w: 160 }, { dx: 568.8, dy: 131, w: 160 }, { dx: 306.4, dy: 223, w: 200 }] };   // M2-STG-03a: Melee Dream Land layout (SmashWiki; heights x 4.338 as battlefield, widths x 5.26)
=======
STAGES.dreamfields = { name: 'Dream Fields', blast: [-255, 255, 250, -123], main: { w: 812.8 }, spawns: [-162, 162, -81, 81], plats: [{ dx: 84, dy: 131, w: 160 }, { dx: 568.8, dy: 131, w: 160 }, { dx: 306.4, dy: 223, w: 200 }], wind: { every: 1200, dur: 240, push: 1.2 } };   // M2-STG-03a: Melee Dream Land layout (SmashWiki; heights x 4.338 as battlefield, widths x 5.26) M2-STG-03b: wind data
>>>>>>> REPLACE
<<<<<<< SEARCH
  if (typeof raw.shieldToggle === 'boolean') out.shieldToggle = raw.shieldToggle;   // M3-A11Y-04a (default absent = off)
  out.vol = {}; for (const k of ['master', 'music', 'sfx', 'voice']) { const v = raw.vol && raw.vol[k]; out.vol[k] = typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(100, Math.round(v))) : 100; }   // M3-AUD-04a: percent per bus
=======
  if (typeof raw.shieldToggle === 'boolean') out.shieldToggle = raw.shieldToggle;   // M3-A11Y-04a (default absent = off)
  if (typeof raw.hazards === 'boolean') out.hazards = raw.hazards;   // M2-STG-03b (default absent = off)
  out.vol = {}; for (const k of ['master', 'music', 'sfx', 'voice']) { const v = raw.vol && raw.vol[k]; out.vol[k] = typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(100, Math.round(v))) : 100; }   // M3-AUD-04a: percent per bus
>>>>>>> REPLACE
<<<<<<< SEARCH
function simStep() {
  frame++;
  if (suddenDeathMsgT > 0) suddenDeathMsgT--;
=======
function stepWind() {   // M2-STG-03b (exact name): a stage's wind blows only with settings.hazards; a pure function of matchFrames
  const W = settings.hazards === true && STAGES[currentStage] && STAGES[currentStage].wind; if (!W) return;
  if (matchFrames % W.every < W.every - W.dur) return;
  const dir = Math.floor(matchFrames / W.every) % 2 === 0 ? 1 : -1;
  players.forEach(p => { if (p.stocks > 0 && !p.ledge && !(p.action && p.action.type === 'grabbed')) p.x += dir * W.push; });
}
function simStep() {
  frame++;
  if (suddenDeathMsgT > 0) suddenDeathMsgT--;
>>>>>>> REPLACE
<<<<<<< SEARCH
  stepPlatforms();   // M2-STG-00c: once per sim update, before the players step
  if (currentStage === 'arena' && arenaWarn(matchFrames)) shake = Math.max(shake, 2);   // M2-STG-05b: the tremor before a transformation (geometry = parts c-d)
=======
  stepPlatforms();   // M2-STG-00c: once per sim update, before the players step
  stepWind();   // M2-STG-03b: after the platforms, before the players step
  if (currentStage === 'arena' && arenaWarn(matchFrames)) shake = Math.max(shake, 2);   // M2-STG-05b: the tremor before a transformation (geometry = parts c-d)
>>>>>>> REPLACE
