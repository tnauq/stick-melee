PROPOSAL: M2-STG-05b
Lane: Lucas | After: M2-STG-05a
Why: Arena Shift (M2-STG-05a) is flat stage data only. There is no transformation cycle: no pure function of matchFrames that selects the active form (base -> one of 4 forms -> base), no 3s warning shake, and no form-specific geometry. stepPlatforms and getPlatforms have no form or cycle field.
Change: Add a cycle pure function arenaForm(f) that returns 'base' | 'fire' | 'ice' | 'grass' | 'normal' based on matchFrames (Melee-like timing). On form change, emit a warning shake 180 frames earlier. For this part, only implement the fire form: when active, replace the stage's plats with the fire platforms (harder edges or extra platforms). Keep all other forms as base geometry for now.
Data: Melee Arena Shift (SmashWiki "Pokemon Stadium") cycle is ~60s base, then ~30s form, repeating. estimate: base 3600f, each form 1800f, warning at -180f. Fire form platforms: estimate from community diagrams, 2 extra side platforms at dy 80, w 120.
Pitfall: (a) the form is a pure function of matchFrames only (no random, no player state); (b) warning shake is presentation (fxRandom ok); (c) do not change other stages.
Done when: a test shows arenaForm(0) === 'base', arenaForm(3600) === 'fire', and during fire the platforms list has the extra ones; a warning shake starts 180f before the change. Existing stages unchanged. G1, G2, G6.
Edit sites: a new arenaForm function and the STAGES.arenashift entry (index-01), stepPlatforms or getPlatforms for form swap (index-10 / index-01). No open item touches Arena Shift geometry.
<<<<<<< ANCHOR view/index-01.txt
const STAGE_KEYS = Object.keys(STAGES);
let currentStage = 'battlefield';
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-10.txt
function stepPlatforms() {   // M2-STG-00c (exact name): moving platforms, a pure function of matchFrames; carries the players standing on them
  platforms.forEach((q, i) => {
>>>>>>> ANCHOR

# CI CHECK 2026-12-17T14:18:42-06:00 OK (2 anchors unique, M2-STG-05b is TODO)
# REJECTED 2026-12-17T14:34:00-06:00 by reviewer: no SEARCH/REPLACE blocks and no numbers a test can check; the fire-form geometry ('2 extra side platforms at dy 80, w 120') is invented with no source and no 'estimate' row; its test only asks that a list grows. Part b is now the clock alone (Backlog 155: arenaForm / arenaWarn, base 3600 / form 1800 / warn 180, section 301); one form's geometry with a source is part c (Next for Harper 4). Lesson: one thing per part, every number sourced or logged as an estimate, a test that measures behaviour.
