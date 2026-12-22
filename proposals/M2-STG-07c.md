PROPOSAL: M2-STG-07c
Why: Cars need to change order every 25s after track is added. Solid bodies lack motion, stepPlatforms doesn't carry on them, ledgeBody stales on reorder.
Change: Add motion to bodies as pure f(matchFrames). Update stepPlatforms for solid moving. Handle ledge on moving body.
Data: 1500 updates estimate.
Pitfall: Don't affect main body. Release ledge on index change.
Done when: Reorder every 1500, carry player, ledge follows or releases.
Edit sites: stages.js, stepPlatforms.
<<<<<<< ANCHOR
STAGES.arena.cycle = { base: 3600, form: 1800, warn: 180, forms: ['fire', 'grass', 'rock', 'water'] };   // M2-STG-05b: transformation clock (estimate, GDD deviations)
>>>>>>> ANCHOR
