PROPOSAL: M1-EDGE-18
Lane: Lucas | After: none
Why: respawn(p) in view/index-09.txt places players at main.x + main.w/2 + (p.id === 0 ? -70 : 70), so simultaneous respawns of same ids or multiple get overlapping or same side; no 4 distinct points, and occupied living player still uses the point but platform appears (overlap ok).
Change: Add const RESPAWN_POINTS = [-90, -40, 40, 90]; In respawn, collect occupiedXs from players with stocks > 0 and (action && action.type === 'respawn' || y < main.y - 100), pick the first free point offset, or cycle by p.id % 4 if all taken. Set p.x = main.x + main.w/2 + offset. Keep y and startAction.
Data: estimate, 4 points spaced ~50 units (from current ±70, Melee has multiple spawn points per stage).
Pitfall: if all points occupied, still place (overlap allowed per spec); do not change y or invincible.
Done when: two players respawned on same frame have |x1 - x2| >= 40; platform still draws under both.
Edit sites: respawn function in view/index-09.txt (items 1-2 edit cpuThink, item 4 onLand; no overlap).
<<<<<<< ANCHOR view/index-09.txt
function respawn(p) {
  const main = platforms[0];
  p.x = main.x + main.w / 2 + (p.id === 0 ? -70 : 70);
  p.y = main.y - 160;   // M1-HIT-08: on the respawn platform, feet 120 above the stage
>>>>>>> ANCHOR

# CI CHECK 2026-12-09T20:13:56-06:00 OK (1 anchors unique, M1-EDGE-18 is TODO)
# REVIEWED 2026-12-09T20:55-06:00 -> item 3 (points [-90, -40, 40, 90] -> [-70, 70, -25, 25] so 2-player respawns keep -70 / +70; slot p.id % 4 first instead of the first free point; only players in action respawn block a point; 40-unit test; the draft's "Done when" already passed at HEAD, replaced by section 169 which forces the collision)
