PROPOSAL: M1-HIT-04
Lane: Harper | After: none
Why: applyHit handles electric (extra hitlag) but has no sleep / freeze / bury / stun types. A sleep hit should put the victim into a sleep state where they cannot act until the timer ends or they are hit.
Change: Add a sleepT field. In applyHit, if opts.sleep, set victim.sleepT = 180 (estimate), clear action/attack, set helpless or a sleep pose. In simStep / controlPlayer, if sleepT > 0, decrement, skip input, no movement. One type this draft.
Data: Sleep duration estimate 180 frames (Melee varies by move, e.g. Jigglypuff Sing ~ few seconds; SmashWiki "Sleep" has no single number). Electric already multiplies hitlag.
Pitfall: Do not apply sleep during hitstop or to invincible. Do not let sleep stack with tumble incorrectly.
Done when: a sleep hit leaves the victim unactionable for ~180 frames (or until hit), then they fall normally. No effect on non-sleep hits.
Edit sites: applyHit (index-05.txt) and the player update in simStep (index-09.txt). Does not overlap current REVIEW items.
<<<<<<< ANCHOR view/index-05.txt
function applyHit(attacker, victim, dmg, bkb, angle, kbg = 100, opts = {}) {
  if (victim.invincible > 0) { attacker.hitstop = Math.max(attacker.hitstop || 0, hitlagFrames(dmg)); emit('particles', victim.x, victim.y - 20, 4, 0); return; }
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-09.txt
    if (p.hitstop > 0) { if (p.hitstop === 1) { if (p.diPending) { applyDI(p); p.diPending = false; } if (p.asdiPending) { applyASDI(p); p.asdiPending = false; } } p.hitstop--; return; }
    updateArms(p);
>>>>>>> ANCHOR

# CI CHECK 2026-12-11T16:19:50-06:00 OK (2 anchors unique, M1-HIT-04 is TODO)
# REVIEWED 2026-12-11T16:45-06:00 -> item 2 as M1-HIT-04a (sleep via a new 'asleep' action instead of a sleepT field; length from % (estimate), mashing, wake on hit, no re-sleep, grounded non-tumble only, own pose; stun split off as Backlog [READY] 89)
