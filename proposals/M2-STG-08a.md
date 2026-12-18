PROPOSAL: M2-STG-08a
Lane: Harper | After: none
Why: simStep's ground check (platforms.forEach in view/index-10.txt) assumes flat plat.y for all platforms; no support for sloped ground segments, so a player walking onto a 20-degree slope does not gain height. Existing solid main stages stay flat.
Change: Add optional main.slopes: [{ x0, x1, dy0, dy1 }] on STAGES entries (relative to main left edge and top). In the ground check, for the main plat, if a slope covers p.x, compute local height = dy0 + (dy1-dy0)*(p.x - x0)/(x1-x0) and use that as the effective plat.y for crossedTop / landing (player y set to effective - 40). Soft platforms unchanged. No new physics, just height query.
Data: 20 degree example estimate (tan(20°)≈0.364, so dy1-dy0 = 0.364 * width for a test slope). Source: none (original, GDD deviations); measured so a walk from left gains ~height of the slope over its length.
Pitfall: do not change soft platforms or wall logic; only the landing band for the main body when a slope applies. Keep existing crossedTop math for flats. Do not make slopes solid walls.
Done when: a test slope of 20 deg on battlefield main makes a standing player walking right gain the expected height (y decreases by the slope amount); existing flat sections 19, 242, 251, 252, 271, 290-292, 302 keep passing; no NaN on edge cases.
Edit sites: STAGES data (index-01), the platforms.forEach ground block in simStep (index-10). No overlap with current REVIEW items (stages/hazards/projectiles).
<<<<<<< ANCHOR view/index-10.txt
    platforms.forEach(plat => {
      const feet = p.y + 40;
      const holdingDown = p.input && p.input.down;
      const tvy = p.vy + p.kbVy;
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-10.txt
      const crossedTop = tvy >= 0 && p.prevY + 40 <= plat.y + 0.01 && feet > plat.y && p.x > plat.x - 4 && p.x < plat.x + plat.w + 4;
      // Main stage is solid on all sides
      if (plat.main && !crossedTop) {
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-01.txt
STAGES.storyheights = { name: 'Story Heights', blast: [-175.7, 173.6, 168, -91], main: { w: 589.12 }, spawns: [-118, 118, -59, 59], plats: [{ dx: -18.42, dy: 101.7, w: 165.7 }, { dx: 441.84, dy: 101.7, w: 165.7 }, { dx: 211.71, dy: 182.2, w: 165.7 }] };   // M2-STG-02a: Melee Yoshi's Story layout, flat (SmashWiki; heights x 4.338, widths x 5.26)
const STAGE_KEYS = Object.keys(STAGES);
>>>>>>> ANCHOR
