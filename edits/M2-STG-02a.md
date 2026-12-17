ITEM: M2-STG-02a
CHANGELOG:
- Add STAGES.storyheights with Melee Yoshi's Story flat layout (main 589.12, side plats overhang, top plat)
- TODO: M2-STG-02a: storyheights stage data matches Melee Yoshi's Story scaled (blast, main.w, plats dx/dy/w, spawns)
- Deviation: none
<<<<<<< SEARCH
const STAGE_KEYS = Object.keys(STAGES);
=======
STAGES.storyheights = { name: 'Story Heights', blast: [-175.7, 173.6, 168, -91], main: { w: 589.12 }, spawns: [-118, 118, -59, 59], plats: [{ dx: -18.42, dy: 101.7, w: 165.7 }, { dx: 441.84, dy: 101.7, w: 165.7 }, { dx: 211.71, dy: 182.2, w: 165.7 }] };   // M2-STG-02a: Melee Yoshi's Story layout, flat (SmashWiki; heights x 4.338, widths x 5.26)
const STAGE_KEYS = Object.keys(STAGES);
>>>>>>> REPLACE
