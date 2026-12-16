PROPOSAL: M2-ENG-03c
Lane: Benjamin | After: M2-ENG-03a
Why: projectiles exist after M2-ENG-03a but do not interact with each other or powershields (ROADMAP M2-ENG-03: clanks with another projectile, gets powershield-reflected). No projectileHits or clank logic yet.
Change: in stepProjectiles or a new projectileHits function, detect overlaps between projectiles (clank: both removed, spark) and with powershields (reflect: flip vx, damage * factor, owner change to reflector). Quote stepProjectiles / projectileHits from Backlog 134/135 once they land.
Data: Melee projectile clank and powershield reflect factors (SmashWiki Projectile page, estimate 1.5x for reflect if not specified).
Pitfall: do not apply hitlag to projectiles (owner no-hitlag rule for part b); keep deterministic (no Math.random).
Done when: two projectiles overlapping are both removed; a powershielded projectile reverses vx and changes owner, with measured positions after N frames.
Edit sites: stepProjectiles in index-05, simStep call site, possibly applyHit for powershield check. No overlap with current open items.
<<<<<<< ANCHOR view/index-05.txt
function queueHit(attacker, victim, ...rest) { hitEvents.push({ attacker, victim, rest }); }
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-10.txt
  players.forEach(p => {   // M1-EDGE-12: one hit pass after every player has stepped (owner decision 32a)
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-11.txt
  matchFrames = 0;
>>>>>>> ANCHOR

# CI CHECK 2026-12-16T14:17:02-06:00 OK (3 anchors unique, M2-ENG-03c is TODO)
# REVIEWED 2026-12-16T14:34-06:00 -> item 74 (rewritten: the draft had no SEARCH / REPLACE blocks and no numbers; now projectileClanks by CLANK_RANGE and the powershield reflect in item 73's projectileHits, POWERSHIELD_REFLECT 0.5 (SmashWiki "Power shield"), test section 289)
