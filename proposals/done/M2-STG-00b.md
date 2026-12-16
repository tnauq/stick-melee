PROPOSAL: M2-STG-00b
Lane: Benjamin | After: M2-STG-00a
Why: resetPositions hard-codes main.w * 0.3 / 0.7 for spawn x; respawn uses global RESPAWN_POINTS [-70, 70, -25, 25] from main centre. New stages need data-driven points so geometry stays identical for battlefield/fd.
Change: add spawns: [dx0, dx1] and respawns: [dx0, dx1, dx2, dx3] to STAGES entries (dx from main centre). In resetPositions use S.spawns; in respawn use S.respawns instead of RESPAWN_POINTS. Keep battlefield/fd values identical (spawns ~ main.w*0.3-centre etc., respawns same offsets).
Data: estimate from current resetPositions (main.w * 0.3 / 0.7 relative to centre) and existing RESPAWN_POINTS; Melee stages have unique spawn points but exact not required for identity.
Pitfall: do not change the actual x/y numbers for battlefield and fd; platforms[0] is always the main; keep the taken-check logic in respawn.
Done when: battlefield and fd spawns/respawns match previous golden positions within 1e-6; a test stage with different points places players there; all existing stage/respawn tests pass.
Edit sites: STAGES in index-01, resetPositions in index-02, respawn in index-09 (no overlap with current open items).
<<<<<<< ANCHOR view/index-02.txt
function resetPositions() {
  platforms = getPlatforms();
  const main = platforms[0];
  players[0].x = main.x + main.w * 0.3;
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-09.txt
const RESPAWN_POINTS = [-70, 70, -25, 25];   // M1-EDGE-18: respawn x offsets from the main-stage centre (estimate; Melee stages have 4)
function respawn(p) {
  const main = platforms[0], cx = main.x + main.w / 2, n = RESPAWN_POINTS.length, i0 = p.id % n;
>>>>>>> ANCHOR

# CI CHECK 2026-12-16T02:18:24-06:00 OK (2 anchors unique, M2-STG-00b is TODO)
# REVIEWED 2026-12-16T02:34-06:00 -> item 65 (spawns as 4 offsets from the main stage's centre, battlefield [-144, 144, -72, 72] / fd [-180, 180, -90, 90] exact; respawns optional per stage with RESPAWN_POINTS kept as the default (section 169 reads it); blocks quote item 64's STAGES line; section 276)
