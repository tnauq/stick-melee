PROPOSAL: M2-STG-05c
Lane: Harper | After: M2-STG-05b
Why: arenaForm(mf) exists after 05b but getPlatforms always returns the base plats from STAGES.arena; no form changes the active platforms. A player on a form-specific platform stays when the form ends.
Change: in getPlatforms, if currentStage === 'arena' && arenaForm(matchFrames) === 'fire', return base main + fire-specific soft plats (extra side platforms). Other forms use base. On form change the previous plats vanish (player falls if standing on them).
Data: estimate from SmashWiki Pokemon Stadium fire form diagrams: extra platforms at dx 100/700, dy 150, w 140 (Melee units x 5.26). Source: community stage data; logged as estimate.
Pitfall: form is pure function of matchFrames only; do not mutate STAGES.arena.plats permanently; player on vanishing soft platform must fall (no snap).
Done when: during fire form the platforms list has the extras; after form ends a player standing on an extra is airborne; base form unchanged; section 291 keeps passing.
Edit sites: getPlatforms in view/index-01.txt (after STAGES.arena definition); no other open item touches the platform list construction.
<<<<<<< ANCHOR view/index-01.txt
function getPlatforms() {
  const S = STAGES[currentStage] || STAGES.battlefield, mainW = S.main.w;   // M2-STG-00a: geometry from the stage data, no stage-name branches
  const mainX = (WORLD_W - mainW) / 2, mainY = WORLD_H * 0.68;
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-01.txt
STAGES.arena = { name: 'Arena Shift', blast: [-230, 230, 180, -111], main: { w: 923.13 }, spawns: [-185, 185, -92, 92], plats: [{ dx: 172.27, dy: 108.45, w: 157.8 }, { dx: 593.07, dy: 108.45, w: 157.8 }] };   // M2-STG-05a: Melee Pokemon Stadium base form (SmashWiki; heights x 4.338, widths x 5.26); transformations = parts b-d
>>>>>>> ANCHOR

# CI CHECK 2026-12-17T21:13:56-06:00 OK (2 anchors unique, M2-STG-05c is TODO)
# REVIEWED 2026-12-18T02:55-06:00 -> Backlog 161 [READY] (rewritten: all 4 forms as data tagged form: on STAGES.arena.plats, base platforms tagged 'base' and gone during a form; getPlatforms filters by arenaForm via S.cycle and records stageForm; stepPlatforms rebuilds platforms on a change and clears onPlat; the draft's fire-only numbers were invented and it had no rebuild step; test section 307)
