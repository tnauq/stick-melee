PROPOSAL: M1-ATK-09
Lane: Lucas | After: none
Why: In simStep (view/index-09.txt), during active attack frames, hitCircle checks only vs opponent hurtboxes; no hitbox-vs-hitbox clank. Grounded attacks pass through each other. Melee clanks when grounded hitboxes overlap same frame with dmg diff <=9: both end and rebound.
Change: Add rebound action to ACTIONS (dur estimate 15). Before the players.forEach(op) hit loop in the active frames block, collect active grounded attackers. If two grounded players have overlapping hitboxes (simple circle overlap of their activeHitboxes), and Math.abs(dmg1 - dmg2) <= 9, startAction both to 'rebound', emit particles/sfx, skip the hit. If diff >9, weaker rebounds, stronger continues. Air attackers never clank.
Data: Clank threshold 9 and rebound lag: estimate (SmashWiki "Clank" / rebound frames vary by character; average ~15 frames, GDD deviations). No exact source found.
Pitfall: Check only grounded vs grounded. Do the overlap check before applying any hits that frame. Rebound ends the attack (clear attackFrame). Do not clank with grabs or actions.
Done when: Two jabs point-blank: both enter rebound action, no damage. Jab vs fsmash: jab rebounds, fsmash continues and hits. Grounded fsmash vs aerial nair: no clank, both can hit. Existing single-hit tests still pass.
Edit sites: view/index-07.txt ACTIONS, view/index-09.txt simStep active frames block. No overlap with current DONE items.
<<<<<<< ANCHOR view/index-07.txt
  knockdown:   { dur: 180 },   // M1-DEF-06c: lie until an input, auto getup after 180 (estimate, GDD deviations)
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-09.txt
      if (frame > atk.startup && frame <= atk.startup + atk.active) {
        if (p.attackType === 'sspecial') p.vx = p.facing * atk.selfVel;
>>>>>>> ANCHOR

# CI CHECK 2026-12-10T20:13:59-06:00 OK (2 anchors unique, M1-ATK-09 is TODO)
# REVIEWED 2026-12-10T20:50:14-06:00 -> item 4 (rebound = stronger hitlag + ceil(0.559 x (own dmg + 10)) per SmashWiki 'Rebound'; one clankCheck() before the step loop instead of inside it; grab boxes excluded; rebound pose; section 186)
