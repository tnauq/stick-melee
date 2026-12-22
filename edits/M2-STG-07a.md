ITEM: M2-STG-07a
CHANGELOG:
- added STAGES.traintop: middle car main body (w 420), two side cars as solid bodies, Melee blast zones
- TODO: M2-STG-07a: name, blast, main.w 420, spawns, geometry [[0,0,420],[-360,0,300],[480,0,360]] all solid, starts at -120 / +120, main ledges, the left car's left ledge = ledgeBody 1, the right car's right ledge = ledgeBody 2, standing on the left car (onPlat 1, y 572), cars still after 600 updates, 2000 random updates finite
- Deviation: none
FILE: src/data/stages.js
<<<<<<< SEARCH
STAGES.arena.cycle = { base: 3600, form: 1800, warn: 180, forms: ['fire', 'grass', 'rock', 'water'] };   // M2-STG-05b: transformation clock (estimate, GDD deviations)
=======
STAGES.arena.cycle = { base: 3600, form: 1800, warn: 180, forms: ['fire', 'grass', 'rock', 'water'] };   // M2-STG-05b: transformation clock (estimate, GDD deviations)
STAGES.traintop = { name: 'Train Top', blast: [-224, 224, 200, -108.8], main: { w: 420 }, spawns: [-120, 120, -60, 60], bodies: [{ dx: -360, dy: 0, w: 300 }, { dx: 480, dy: 0, w: 360 }] };   // M2-STG-07a: original hazard stage (Big Blue-like): the middle car is the main body (spawns, respawn, blast zones, CPU), two more cars as solid bodies, 60-unit gaps (estimate, GDD deviations); the track is part b
>>>>>>> REPLACE
