ITEM: M2-ENG-01b
CHANGELOG:
- Moved STAGES data (including craneyard.ball and arena.cycle) into src/data/stages.js as export const STAGES, with property assignments after.
- Added import { STAGES } from './src/data/stages.js'; after the <script type="module"> line in index.html.
- Replaced the 7 STAGES definition lines in index.html with a comment, and removed the arena.cycle assignment after currentStage.
- TODO: M2-ENG-01b: src/data/stages.js is bundled and has export const STAGES = ; index.html has the import line, no const STAGES and no STAGES.<id> = line; the STAGES data hash is 081e70b89c6cbc54; a 600-update CPU match on Fountain Steps stays finite
- Deviation: none
FILE: src/data/stages.js
<<<<<<< SEARCH
=======
export const STAGES = { battlefield: { name: 'Proving Grounds', blast: [-224, 224, 200, -108.8], main: { w: 720, ledges: [true, true] }, spawns: [-144, 144, -72, 72], plats: [{ dx: 72, dy: 118, w: 187.2 }, { dx: 460.8, dy: 118, w: 187.2 }, { dx: 266.4, dy: 236, w: 187.2 }] }, fd: { name: 'Last Stand', blast: [-246, 246, 188, -140], main: { w: 900, ledges: [true, true] }, spawns: [-180, 180, -90, 90], plats: [] } };   // M2-STG-01 names; M2-STG-00a: main.w = main stage width, plats = soft platforms { dx from the main stage's left edge, dy above its top, w } M2-STG-00b: spawns offsets from centre M2-STG-00d: ledges [left, right] grabbable
STAGES.dreamfields = { name: 'Dream Fields', blast: [-255, 255, 250, -123], main: { w: 812.8 }, spawns: [-162, 162, -81, 81], plats: [{ dx: 84, dy: 131, w: 160 }, { dx: 568.8, dy: 131, w: 160 }, { dx: 306.4, dy: 223, w: 200 }], wind: { every: 1200, dur: 240, push: 1.2 } };   // M2-STG-03a: Melee Dream Land layout (SmashWiki; heights x 4.338 as battlefield, widths x 5.26) M2-STG-03b: wind data
STAGES.storyheights = { name: 'Story Heights', blast: [-175.7, 173.6, 168, -91], main: { w: 589.12 }, spawns: [-118, 118, -59, 59], plats: [{ dx: -18.42, dy: 101.7, w: 165.7 }, { dx: 441.84, dy: 101.7, w: 165.7 }, { dx: 211.71, dy: 182.2, w: 165.7 }, { dx: 599.12, dy: -40, w: 70, motion: { ax: 0, ay: 120, period: 1080 } }] };   // M2-STG-02a: Melee Yoshi's Story layout, flat (SmashWiki; heights x 4.338, widths x 5.26) M2-STG-02b: Randall cloud
STAGES.craneyard = { name: 'Crane Yard', blast: [-224, 224, 200, -108.8], main: { w: 800 }, spawns: [-160, 160, -80, 80], plats: [{ dx: 300, dy: 150, w: 200, motion: { ax: 250, ay: 0, period: 900 } }] };   // M2-STG-06a: original hazard stage; girder sweeps +-250 (wrecking ball = part b)
STAGES.arena = { name: 'Arena Shift', blast: [-230, 230, 180, -111], main: { w: 923.13 }, spawns: [-185, 185, -92, 92], plats: [{ dx: 172.27, dy: 108.45, w: 157.8, form: 'base' }, { dx: 593.07, dy: 108.45, w: 157.8, form: 'base' }, { dx: 120, dy: 170, w: 130, form: 'fire' }, { dx: 640, dy: 100, w: 180, form: 'fire' }, { dx: 110, dy: 140, w: 170, form: 'grass' }, { dx: 520, dy: 90, w: 120, form: 'grass' }, { dx: 660, dy: 180, w: 120, form: 'grass' }, { dx: 100, dy: 210, w: 120, form: 'rock' }, { dx: 680, dy: 120, w: 150, form: 'rock' }, { dx: 130, dy: 110, w: 140, form: 'water' }, { dx: 630, dy: 150, w: 170, form: 'water' }] };   // M2-STG-05a: Melee Pokemon Stadium base form (SmashWiki; heights x 4.338, widths x 5.26); transformations = parts b-d
STAGES.fountain = { name: 'Fountain Steps', blast: [-198.75, 198.75, 202.5, -146.25], main: { w: 666.4 }, spawns: [-133, 133, -67, 67], plats: [{ dx: 72.9, dy: 86.8, w: 113.1, motion: { ax: 0, ay: 43.4, period: 600, phase: 0 } }, { dx: 480.4, dy: 86.8, w: 113.1, motion: { ax: 0, ay: 43.4, period: 600, phase: Math.PI } }, { dx: 258.2, dy: 185.5, w: 150 }] };   // M2-STG-04b: side platforms rise and sink half a cycle apart (estimate, GDD deviations)
STAGES.craneyard.ball = { pivot: 220, len: 190, amp: 1, every: 1800, dur: 240, r: 28, dmg: 18, bkb: 60, angle: 45, kbg: 100 };   // M2-STG-06b: wrecking ball, one swing in the last 240 updates of every 1800 (original design, estimate)
STAGES.arena.cycle = { base: 3600, form: 1800, warn: 180, forms: ['fire', 'grass', 'rock', 'water'] };   // M2-STG-05b: transformation clock (estimate, GDD deviations)
>>>>>>> REPLACE
FILE: index.html
<<<<<<< SEARCH
<script type="module">
=======
<script type="module">
import { STAGES } from './src/data/stages.js';
>>>>>>> REPLACE
<<<<<<< SEARCH
const STAGES = { battlefield: { name: 'Proving Grounds', blast: [-224, 224, 200, -108.8], main: { w: 720, ledges: [true, true] }, spawns: [-144, 144, -72, 72], plats: [{ dx: 72, dy: 118, w: 187.2 }, { dx: 460.8, dy: 118, w: 187.2 }, { dx: 266.4, dy: 236, w: 187.2 }] }, fd: { name: 'Last Stand', blast: [-246, 246, 188, -140], main: { w: 900, ledges: [true, true] }, spawns: [-180, 180, -90, 90], plats: [] } };   // M2-STG-01 names; M2-STG-00a: main.w = main stage width, plats = soft platforms { dx from the main stage's left edge, dy above its top, w } M2-STG-00b: spawns offsets from centre M2-STG-00d: ledges [left, right] grabbable
STAGES.dreamfields = { name: 'Dream Fields', blast: [-255, 255, 250, -123], main: { w: 812.8 }, spawns: [-162, 162, -81, 81], plats: [{ dx: 84, dy: 131, w: 160 }, { dx: 568.8, dy: 131, w: 160 }, { dx: 306.4, dy: 223, w: 200 }], wind: { every: 1200, dur: 240, push: 1.2 } };   // M2-STG-03a: Melee Dream Land layout (SmashWiki; heights x 4.338 as battlefield, widths x 5.26) M2-STG-03b: wind data
STAGES.storyheights = { name: 'Story Heights', blast: [-175.7, 173.6, 168, -91], main: { w: 589.12 }, spawns: [-118, 118, -59, 59], plats: [{ dx: -18.42, dy: 101.7, w: 165.7 }, { dx: 441.84, dy: 101.7, w: 165.7 }, { dx: 211.71, dy: 182.2, w: 165.7 }, { dx: 599.12, dy: -40, w: 70, motion: { ax: 0, ay: 120, period: 1080 } }] };   // M2-STG-02a: Melee Yoshi's Story layout, flat (SmashWiki; heights x 4.338, widths x 5.26) M2-STG-02b: Randall cloud
STAGES.craneyard = { name: 'Crane Yard', blast: [-224, 224, 200, -108.8], main: { w: 800 }, spawns: [-160, 160, -80, 80], plats: [{ dx: 300, dy: 150, w: 200, motion: { ax: 250, ay: 0, period: 900 } }] };   // M2-STG-06a: original hazard stage; girder sweeps +-250 (wrecking ball = part b)
STAGES.arena = { name: 'Arena Shift', blast: [-230, 230, 180, -111], main: { w: 923.13 }, spawns: [-185, 185, -92, 92], plats: [{ dx: 172.27, dy: 108.45, w: 157.8, form: 'base' }, { dx: 593.07, dy: 108.45, w: 157.8, form: 'base' }, { dx: 120, dy: 170, w: 130, form: 'fire' }, { dx: 640, dy: 100, w: 180, form: 'fire' }, { dx: 110, dy: 140, w: 170, form: 'grass' }, { dx: 520, dy: 90, w: 120, form: 'grass' }, { dx: 660, dy: 180, w: 120, form: 'grass' }, { dx: 100, dy: 210, w: 120, form: 'rock' }, { dx: 680, dy: 120, w: 150, form: 'rock' }, { dx: 130, dy: 110, w: 140, form: 'water' }, { dx: 630, dy: 150, w: 170, form: 'water' }] };   // M2-STG-05a: Melee Pokemon Stadium base form (SmashWiki; heights x 4.338, widths x 5.26); transformations = parts b-d
STAGES.fountain = { name: 'Fountain Steps', blast: [-198.75, 198.75, 202.5, -146.25], main: { w: 666.4 }, spawns: [-133, 133, -67, 67], plats: [{ dx: 72.9, dy: 86.8, w: 113.1, motion: { ax: 0, ay: 43.4, period: 600, phase: 0 } }, { dx: 480.4, dy: 86.8, w: 113.1, motion: { ax: 0, ay: 43.4, period: 600, phase: Math.PI } }, { dx: 258.2, dy: 185.5, w: 150 }] };   // M2-STG-04b: side platforms rise and sink half a cycle apart (estimate, GDD deviations)
STAGES.craneyard.ball = { pivot: 220, len: 190, amp: 1, every: 1800, dur: 240, r: 28, dmg: 18, bkb: 60, angle: 45, kbg: 100 };   // M2-STG-06b: wrecking ball, one swing in the last 240 updates of every 1800 (original design, estimate)
=======
// M2-ENG-01b: the stage data (STAGES) lives in src/data/stages.js
>>>>>>> REPLACE
<<<<<<< SEARCH
let currentStage = 'battlefield';
STAGES.arena.cycle = { base: 3600, form: 1800, warn: 180, forms: ['fire', 'grass', 'rock', 'water'] };   // M2-STG-05b: transformation clock (estimate, GDD deviations)
=======
let currentStage = 'battlefield';
>>>>>>> REPLACE
