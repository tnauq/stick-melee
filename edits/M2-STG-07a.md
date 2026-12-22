ITEM: M2-STG-07a
CHANGELOG:
- Added STAGES.traintop with middle car as main (w 420), two side cars as solid bodies (dx -360/w300, dx 480/w360), Melee blast zones, spawns.
- TODO: M2-STG-07a: TODO line passes (name, blast, main.w 420, spawns, geometry all solid, starts, ledges, onPlat, still after updates, finite).
- Deviation: none
<<<<<<< SEARCH
STAGES.arena.cycle = { base: 3600, form: 1800, warn: 180, forms: ['fire', 'grass', 'rock', 'water'] };   // M2-STG-05b: transformation clock (estimate, GDD deviations)
=======
STAGES.arena.cycle = { base: 3600, form: 1800, warn: 180, forms: ['fire', 'grass', 'rock', 'water'] };   // M2-STG-05b: transformation clock (estimate, GDD deviations)
STAGES.traintop = { name: 'Train Top', blast: [-224, 224, 200, -108.8], main: { w: 420 }, spawns: [-120, 120, -60, 60], bodies: [{ dx: -360, dy: 0, w: 300 }, { dx: 480, dy: 0, w: 360 }] };   // M2-STG-07a: original hazard stage (Big Blue-like): the middle car is the main body (spawns, respawn, blast zones, CPU), two more cars as solid bodies, 60-unit gaps (estimate, GDD deviations); the track is part b
>>>>>>> REPLACE
