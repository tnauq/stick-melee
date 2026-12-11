PROPOSAL: M1-HIT-05
Lane: Benjamin | After: none
Why: applyHit sets dir = Math.sign(victim.x - attacker.x) || attacker.facing then kbVx = Math.cos(rad) * dir * kb * KB_SPEED, so every hit goes away from attacker centre; no support for per-hitbox flip 'facing' or 'reverse'.
Change: Add optional flip to hitbox data (default 'away'). In the simStep call to applyHit, pass flip from the hb. Inside applyHit, after rad computation, if (opts.flip === 'facing') dir = attacker.facing; else if (opts.flip === 'reverse') dir = -Math.sign(victim.x - attacker.x) || -attacker.facing; else current.
Data: Melee default is along attacker facing (SmashWiki); reverse for some circles. estimate which.
Pitfall: preserve 361 Sakurai and existing dir for non-flipped; do not alter golden frame data.
Done when: a dsmash back-circle hit on a target behind the attacker has kbVx opposite the attacker's facing.
Edit sites: applyHit dir lines (index-05.txt) and the applyHit call in simStep (index-09.txt).
<<<<<<< ANCHOR view/index-05.txt
  const dir = Math.sign(victim.x - attacker.x) || attacker.facing;
  // Compute launch vector from rad and dir directly for exact zero at 0 deg
  victim.kbVx = Math.cos(rad) * dir * kb * KB_SPEED;
>>>>>>> ANCHOR

# CI CHECK 2026-12-11T12:16:27-06:00 OK (1 anchors unique, M1-HIT-05 is TODO)
# REJECTED 2026-12-11T13:05-06:00 by reviewer: the core claim 'Melee default is along attacker facing' has no source, and switching the default would change every cross-up hit without listing them; the done-when (dsmash back circle sends backward) already holds today (dir = away from the attacker centre), so the test would not measure a gap. Redraft with the Melee rule cited (SmashWiki 'Reverse hit' / 'Angle'), the list of moves whose direction changes, and one test that fails today; draft after M1-DEF-02a lands (it changes the same opts text).
