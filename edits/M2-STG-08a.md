ITEM: M2-STG-08a
CHANGELOG:
- Added SLOPE_SNAP constant and slope field to soft platforms from stage data
- Ground check uses sloped top surface for landing, crossing, and snap on slopes
- Render draws sloped platforms as slanted polygons
- TODO: M2-STG-08a: slope kept by getPlatforms; a drop lands on the surface; walking up 30 updates grounded with dy = dx x -0.364 +-1.5 and <= -20; walking down grounded within 0.5 of the surface; a jump leaves it; no flat fillRect for it
- Deviation: none
<<<<<<< SEARCH
const WALL_BOUNCE = 0.5;
=======
const WALL_BOUNCE = 0.5;
const SLOPE_SNAP = 8;   // M2-STG-08a (exact): a grounded player follows a sloped platform down by up to 8 units per update
>>>>>>> REPLACE
<<<<<<< SEARCH
h: 12, soft: true, motion: q.motion || null,
=======
h: 12, soft: true, slope: q.slope || 0, motion: q.motion || null,
>>>>>>> REPLACE
<<<<<<< SEARCH
      const tvy = p.vy + p.kbVy;
=======
      const tvy = p.vy + p.kbVy;
      const top = plat.slope ? plat.y + Math.max(0, Math.min(plat.w, p.x - plat.x)) * plat.slope : plat.y, top0 = plat.slope ? plat.y + Math.max(0, Math.min(plat.w, p.prevX - plat.x)) * plat.slope : plat.y;   // M2-STG-08a: the surface under the player after / before the move (flat: plat.y)
      const snap = plat.slope && was.ground && p.onPlat === platforms.indexOf(plat) ? SLOPE_SNAP : 0;   // M2-STG-08a: a grounded player stays on a slope going down
>>>>>>> REPLACE
<<<<<<< SEARCH
p.prevY + 40 <= plat.y + 0.01 && feet > plat.y &&
=======
p.prevY + 40 <= top0 + 0.01 && feet > top &&
>>>>>>> REPLACE
<<<<<<< SEARCH
feet > plat.y && feet < plat.y + plat.h + Math.max(14, tvy + 2) && tvy >= 0) || crossedTop) {
=======
feet > top - snap && feet < top + plat.h + Math.max(14, tvy + 2) && tvy >= 0) || crossedTop) {
>>>>>>> REPLACE
<<<<<<< SEARCH
        p.y = plat.y - 40;
=======
        p.y = top - 40;   // M2-STG-08a
>>>>>>> REPLACE
<<<<<<< SEARCH
    ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
=======
    if (plat.slope) { ctx.beginPath(); ctx.moveTo(plat.x, plat.y); ctx.lineTo(plat.x + plat.w, plat.y + plat.w * plat.slope); ctx.lineTo(plat.x + plat.w, plat.y + plat.w * plat.slope + plat.h); ctx.lineTo(plat.x, plat.y + plat.h); ctx.closePath(); ctx.fill(); } else ctx.fillRect(plat.x, plat.y, plat.w, plat.h);   // M2-STG-08a: a slope is drawn slanted
>>>>>>> REPLACE
