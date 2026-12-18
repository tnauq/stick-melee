ITEM: M2-STG-06a
CHANGELOG:
- Added STAGES.craneyard: original hazard stage with 200-wide girder sweeping +-250 on 900-update sine (always over stage)
- TODO: M2-STG-06a:
- Deviation: none
<<<<<<< SEARCH
const STAGE_KEYS = Object.keys(STAGES);
=======
STAGES.craneyard = { name: 'Crane Yard', blast: [-224, 224, 200, -108.8], main: { w: 800 }, spawns: [-160, 160, -80, 80], plats: [{ dx: 300, dy: 150, w: 200, motion: { ax: 250, ay: 0, period: 900 } }] };   // M2-STG-06a: original hazard stage; girder sweeps +-250 (wrecking ball = part b)
const STAGE_KEYS = Object.keys(STAGES);
>>>>>>> REPLACE
