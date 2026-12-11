PROPOSAL: M1-GRAB-03
Lane: Harper | After: none
Why: After a grab ends (throw or release), the victim has no temporary immunity to being grabbed again. Same-frame mutual grabs are already resolved (lower port wins), but regrab on the next updates and post-grab immunity are missing. Melee has grab immunity after being released/thrown so you can't chain-grab infinitely without tech or positioning.
Change: Add a grabImmunity timer (frames) on the player. Set it to 20 on throw/release end (estimate). In the grab hit detection (wherever grab boxes are tested against players), skip if the target has grabImmunity > 0. Decrement the timer each update in simStep next to other timers (hitstun etc.).
Data: estimate 20 frames immunity (rough Melee regrab window; no exact SmashWiki number found quickly, GDD deviations).
Pitfall: Don't apply immunity on the same frame as the grab itself; only after the action ends. Don't block command grabs if the item intends otherwise. Don't affect the existing same-frame resolution.
Done when: After a throw or release, the victim cannot be grabbed for the next 20 updates; a grab attempt on frame 21 succeeds. Same-frame mutual still works. G1, G2.
Edit sites: player init or startAction end for grab actions (view/index-07 or -08), simStep timer decrement (view/index-09), and the grab hit test site (likely in hit resolution or activeHitboxes use, view/index-09 or hit.js equivalent).
<<<<<<< ANCHOR view/index-09.txt
  players.forEach(q => { q.shieldAge = q.shielding ? (q.shieldAge || 0) + 1 : 0; if (q.pivotT > 0) q.pivotT--; });
>>>>>>>
<<<<<<< ANCHOR view/index-07.txt
  knockdown:   { dur: 180 },   // M1-DEF-06c: lie until an input, auto getup after 180 (estimate, GDD deviations)
>>>>>>> ANCHOR
