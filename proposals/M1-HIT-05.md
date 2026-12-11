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
