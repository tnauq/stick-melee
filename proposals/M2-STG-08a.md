PROPOSAL: M2-STG-08a
Lane: Harper | After: none
Why: simStep's ground collision assumes flat platforms (crossedTop on plat.y), no support for slopes; Train Top and others need solid sloped bodies. No slope data format exists.
Change: Add optional slopes array to stage main, e.g. main.slopes: [{x0, x1, dy0, dy1}]. In simStep ground check (platforms.forEach), for sloped segs compute height at player's x and use that as the surface y for landing/standing. Player walking up 20 deg slope gains height accordingly.
Data: estimate - 20 degree slope as dy1-dy0 / (x1-x0) = tan(20°) ≈ 0.364; no Melee source for original stages.
Pitfall: must preserve existing flat platform behavior and all KO/fuzz tests; slopes only affect ground collision, not ledges or blast.
Done when: a test player walking across a 20° slope segment ends higher by the expected rise; existing sections 19, 242, 251, 252, 271, 290-292, 302 keep passing.
Edit sites: STAGES data (index-01), simStep ground loop (index-10). No overlap with open items.
<<<<<<< ANCHOR view/index-10.txt
  platforms.forEach(plat => {
    if (plat.soft && p.vy > 0) return;
    const crossedTop = p.vy >= 0 && p.y - p.vy <= plat.y && p.y >= plat.y && p.x >= plat.x && p.x <= plat.x + plat.w;
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-01.txt
const STAGE_KEYS = Object.keys(STAGES);
>>>>>>> ANCHOR
