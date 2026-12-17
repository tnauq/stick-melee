PROPOSAL: M2-STG-02b
Lane: Lucas | After: M2-STG-02a
Why: After Story Heights (M2-STG-02a) is added as flat stage data, there is no soft platform whose path follows Melee's Randall cloud under the right edge. stepPlatforms currently supports only sine motion {ax, ay, period}; a pure sine cannot draw Randall's loop. getPlatforms and stepPlatforms have no waypoint or path-type field.
Change: Extend platform motion to support a path type 'waypoints': an array of {x, y, frames} relative to the platform's x0/y0. In stepPlatforms, for motion.type === 'waypoints', advance along the list by matchFrames, interpolating linearly between points, wrapping at the total duration. Add the Randall platform to STAGES.storyheights.plats with motion: { type: 'waypoints', points: [...] }. No change to sine motion.
Data: Randall timing and positions: estimate. Derived from SmashWiki "Yoshi's Story" stage diagram and community frame-data notes (cloud loops roughly every 4-5 seconds, path roughly elliptical ~80 units wide by 40 high under the right lip). Exact Melee numbers not found in local research; logged as estimate.
Pitfall: (a) keep the motion pure (no Math.random, no player-dependent state); (b) interpolation must be continuous so players standing on it are carried smoothly; (c) do not alter existing sine platforms (M2-STG-00c).
Done when: a test shows the Randall platform's y (or x) at matchFrames 0, 60, 120 differs from a pure sine of the same period, and a player standing on it is carried by the delta each update. Existing sine platforms keep their positions. G1, G2, G6.
Edit sites: getPlatforms / stepPlatforms (index-01 / index-10) and the STAGES entry added by M2-STG-02a (index-01). No open item in REVIEW.md touches the motion branch or the new stage's plats after 02a.
<<<<<<< ANCHOR view/index-10.txt
function stepPlatforms() {   // M2-STG-00c (exact name): moving platforms, a pure function of matchFrames; carries the players standing on them
  platforms.forEach((q, i) => {
    if (!q.motion) return;
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-01.txt
STAGES.dreamfields = { name: 'Dream Fields', blast: [-255, 255, 250, -123], main: { w: 812.8 }, spawns: [-162, 162, -81, 81], plats: [{ dx: 84, dy: 131, w: 160 }, { dx: 568.8, dy: 131, w: 160 }, { dx: 306.4, dy: 223, w: 200 }] };   // M2-STG-03a: Melee Dream Land layout (SmashWiki; heights x 4.338 as battlefield, widths x 5.26)
const STAGE_KEYS = Object.keys(STAGES);
>>>>>>> ANCHOR

# CI CHECK 2026-12-17T13:13:24-06:00 OK (2 anchors unique, M2-STG-02b is TODO)
# REVIEWED 2026-12-17T14:34:00-06:00 -> Backlog [READY] 154 (rewritten: no waypoint path type; Randall = item 66's sine motion as data, dx 599.12 dy -40 w 70, ay 120, period 1080, estimate; the test 'differs from a pure sine' tested the implementation, not behaviour: section 300 measures the path and a rider)
