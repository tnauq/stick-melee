PROPOSAL: M2-STG-07a
Lane: Harper | After: none
Why: getPlatforms in view/index-01.txt always builds platforms[0] as the solid main stage from S.main.w (with ledges), then concatenates soft plats from S.plats. No Train Top stage exists yet (STAGES has no 'train' or similar). ROADMAP M2-STG-07 needs a layout of 3 cars of different lengths with gaps as stage data.
Change: Add STAGES.traintop = { name: 'Train Top', blast: [-220, 220, 190, -120], main: { w: 400, ledges: [false, false] }, spawns: [-80, 80, -40, 40], plats: [{ dx: 0, dy: 0, w: 180 }, { dx: 220, dy: 0, w: 240 }, { dx: 500, dy: 0, w: 160 }] };   // M2-STG-07a: 3 soft cars of different lengths with gaps over a deadly short track (main is the track, no ledges; cars at dy=0 so they sit on the track height). Car motion and the track hazard are later parts. getPlatforms will make the short main the solid track and the three plats soft platforms.
Data: estimate (Melee Train Top cars are long moving platforms; widths ~180/240/160 world units from typical Smash stage scales * MELEE_SCALE; gaps ~40; main track short so players fall off ends into blast). Source: SmashWiki "Train Top" for concept, numbers estimate.
Pitfall: making cars the main body (platforms[0] must be one solid); if main.w is the full train length it has no gaps. Keep cars as S.plats soft, main as short deadly track.
Done when: a test loads currentStage = 'traintop', getPlatforms() returns 1 main (w=400, soft:false) + 3 soft plats with the widths and dx gaps; a player standing on a car (soft) can drop through or be carried; standing on main falls? No, main is solid. Sections for stage load and platform count pass. G1, G6.
Edit sites: STAGES object in view/index-01.txt (after STAGES.fountain line); no overlap with current REVIEW items (92/93 touch index-05 and index-10).
<<<<<<< ANCHOR view/index-01.txt
STAGES.fountain = { name: 'Fountain Steps', blast: [-198.75, 198.75, 202.5, -146.25], main: { w: 666.4 }, spawns: [-133, 133, -67, 67], plats: [{ dx: 72.9, dy: 86.8, w: 113.1, motion: { ax: 0, ay: 43.4, period: 600, phase: 0 } }, { dx: 480.4, dy: 86.8, w: 113.1, motion: { ax: 0, ay: 43.4, period: 600, phase: Math.PI } }, { dx: 258.2, dy: 185.5, w: 150 }] };   // M2-STG-04b: side platforms rise and sink half a cycle apart (estimate, GDD deviations)
const STAGE_KEYS = Object.keys(STAGES);
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-01.txt
function getPlatforms() {
  const S = STAGES[currentStage] || STAGES.battlefield, mainW = S.main.w;   // M2-STG-00a: geometry from the stage data, no stage-name branches
  const mainX = (WORLD_W - mainW) / 2, mainY = WORLD_H * 0.68;
  return [{ x: mainX, y: mainY, w: mainW, h: 18, main: true, soft: false, depth: STAGE_DEPTH, ledges: S.main.ledges || [true, true] }]   // M2-STG-00d: [left, right] grabbable
    .concat((S.plats || []).map(q => ({ x: mainX + q.dx, y: mainY - q.dy, w: q.w, h: 12, soft: true, motion: q.motion || null, x0: mainX + q.dx, y0: mainY - q.dy })));   // M2-STG-00c: motion { ax, ay, period } around (x0, y0)
}
>>>>>>> ANCHOR

# CI CHECK 2026-12-18T02:23:35-06:00 OK (2 anchors unique, M2-STG-07a is TODO)
# REJECTED 2026-12-18T02:55-06:00 by reviewer: wrong design at its core. (1) Cars at dy 0 sit at exactly the track's height, so standing on a car is standing on the track: no gaps exist in practice. (2) resetPositions spawns players at main.y - 40, i.e. on the track (the deadly part, once part c lands). (3) Train cars are solid bodies with grabbable ends (Melee Big Blue); soft cars let players drop through to the track. getPlatforms has exactly one solid body (platforms[0]), so Train Top needs several solid bodies first: M2-STG-07 now depends on M2-STG-08 (see ROADMAP). Lesson: before choosing soft vs solid, list what the stage's players must be able to do (stand, drop, grab a ledge, be carried) and check each against the collision code you quote.
