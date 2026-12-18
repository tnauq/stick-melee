ITEM: M2-STG-04b
CHANGELOG:
- Fountain Steps side platforms rise and sink on 600-update sine, phases 0 and PI (ay 43.4)
- stepPlatforms supports optional motion.phase
- TODO: M2-STG-04b: Fountain side platforms oscillate
- Deviation: none
<<<<<<< SEARCH
    const s = Math.sin(2 * Math.PI * matchFrames / q.motion.period), nx = q.x0 + q.motion.ax * s, ny = q.y0 + q.motion.ay * s, dx = nx - q.x, dy = ny - q.y;
=======
    const s = Math.sin(2 * Math.PI * matchFrames / q.motion.period + (q.motion.phase || 0)), nx = q.x0 + q.motion.ax * s, ny = q.y0 + q.motion.ay * s, dx = nx - q.x, dy = ny - q.y;
>>>>>>> REPLACE
<<<<<<< SEARCH
STAGES.fountain = { name: 'Fountain Steps', blast: [-198.75, 198.75, 202.5, -146.25], main: { w: 666.4 }, spawns: [-133, 133, -67, 67], plats: [{ dx: 72.9, dy: 86.8, w: 113.1 }, { dx: 480.4, dy: 86.8, w: 113.1 }, { dx: 258.2, dy: 185.5, w: 150 }] };   // M2-STG-04a: Melee Fountain of Dreams layout (SmashWiki); side platforms still (motion = part b)
=======
STAGES.fountain = { name: 'Fountain Steps', blast: [-198.75, 198.75, 202.5, -146.25], main: { w: 666.4 }, spawns: [-133, 133, -67, 67], plats: [{ dx: 72.9, dy: 86.8, w: 113.1, motion: { ax: 0, ay: 43.4, period: 600, phase: 0 } }, { dx: 480.4, dy: 86.8, w: 113.1, motion: { ax: 0, ay: 43.4, period: 600, phase: Math.PI } }, { dx: 258.2, dy: 185.5, w: 150 }] };   // M2-STG-04b: side platforms rise and sink half a cycle apart (estimate, GDD deviations)
>>>>>>> REPLACE
