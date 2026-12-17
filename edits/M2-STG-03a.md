ITEM: M2-STG-03a
CHANGELOG:
- Added STAGES.dreamfields with Melee Dream Land layout data (blast zones, main width, spawns, platforms)
- TODO: M2-STG-03a: Dream Fields stage data present with correct blast/plats
- Deviation: none
<<<<<<< SEARCH
const STAGE_KEYS = Object.keys(STAGES);
=======
STAGES.dreamfields = { name: 'Dream Fields', blast: [-255, 255, 250, -123], main: { w: 812.8 }, spawns: [-162, 162, -81, 81], plats: [{ dx: 84, dy: 131, w: 160 }, { dx: 568.8, dy: 131, w: 160 }, { dx: 306.4, dy: 223, w: 200 }] };   // M2-STG-03a: Melee Dream Land layout (SmashWiki; heights x 4.338 as battlefield, widths x 5.26)
const STAGE_KEYS = Object.keys(STAGES);
>>>>>>> REPLACE
