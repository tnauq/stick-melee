ITEM: M2-STG-05a
CHANGELOG:
- Added STAGES.arena as the base form of Melee Pokemon Stadium (Arena Shift) with blast, main, spawns and two platforms (M2-STG-05a).
- TODO: M2-STG-05a: Arena Shift stage data is present with Melee-scaled geometry.
- Deviation: none
<<<<<<< SEARCH
const STAGE_KEYS = Object.keys(STAGES);
=======
STAGES.arena = { name: 'Arena Shift', blast: [-230, 230, 180, -111], main: { w: 923.13 }, spawns: [-185, 185, -92, 92], plats: [{ dx: 172.27, dy: 108.45, w: 157.8 }, { dx: 593.07, dy: 108.45, w: 157.8 }] };   // M2-STG-05a: Melee Pokemon Stadium base form (SmashWiki; heights x 4.338, widths x 5.26); transformations = parts b-d
const STAGE_KEYS = Object.keys(STAGES);
>>>>>>> REPLACE
