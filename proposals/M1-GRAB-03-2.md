PROPOSAL: M1-GRAB-03
Lane: Harper | After: none
Why: After a grab ends (throw or release), the victim has no temporary immunity to being grabbed again. Same-frame mutual grabs are already resolved (lower port wins), but regrab on subsequent updates is possible. Melee has grab immunity after being released/thrown to prevent infinite chain-grabs without positioning or tech.
Change: Add a grabImmunity timer (frames) on the player. Set it to 20 on throw/release end (estimate). In the grab hit detection inside stepAction's grab/dashgrab case, skip the target if grabImmunity > 0. Decrement the timer each update in simStep next to other timers (hitstun, etc.).
Data: estimate 20 frames immunity (rough Melee regrab window; no exact SmashWiki number found, GDD deviations).
Pitfall: Don't apply immunity on the same frame as the grab itself; only after the action ends. Don't block command grabs if the item intends otherwise. Don't affect the existing same-frame resolution.
Done when: After a throw or release, the victim cannot be grabbed for the next 20 updates; a grab attempt on frame 21 succeeds. Same-frame mutual still works. G1, G2.
Edit sites: stepAction grab case and release points (view/index-07.txt), simStep timer decrement (view/index-09.txt). No shared lines with current REVIEW items (CPU-02 in cpuThink, ATK-09 in simStep clank).
<<<<<<< ANCHOR view/index-07.txt
      if (a.t >= winLo && a.t <= winHi && !p.grabInfo) {
        const op = otherPlayer(p), dx = op.x - p.x;
        if (op.stocks > 0 && !op.ledge && !isIntangible(op) && !(op.invincible > 0) && !(op.action && /^(grabbed|hold|pummel|throw)$/.test(op.action.type)) &&
            Math.sign(dx) === p.facing && Math.abs(dx) < reach && Math.abs(op.y - p.y) < 40) {
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-09.txt
  players.forEach(q => { q.shieldAge = q.shielding ? (q.shieldAge || 0) + 1 : 0; if (q.pivotT > 0) q.pivotT--; });
>>>>>>> ANCHOR

# CI CHECK 2026-12-11T00:14:38-06:00 OK (2 anchors unique, M1-GRAB-03 is TODO)
