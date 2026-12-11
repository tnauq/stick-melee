PROPOSAL: M1-EDGE-12
Lane: Benjamin | After: M1-ATK-10
Why: hit testing happens inside the per-player loop in simStep (players.forEach(p => { ... hitCircle and applyHit ... })), so slot order makes P1's roll intangible frames mismatch P0's (ROADMAP: P1 rolling hit on frames 3 and 17+, P2 on 3-4 and 18+). Need the hit TEST (positions) after every player has stepped.
Change: after the per-player loop (same place item 1 applies queued hits), run a second pass that collects active hitboxes for all players who attacked this update, tests them against all others using current (post-step) positions, and queues the hits. Keep p.hbPrev updated at the end of each player's step for swept. hitLog still set on queue so rehits work. Apply as now.
Data: estimate; Melee hitboxes are tested after all movement that frame.
Pitfall: do not double-apply; clear or use the queue from item 1. Swept circles (hbPrev) must use the previous frame's positions correctly.
Done when: both players' rolls have matching intangible windows (P0 and P1 both intangible frames 4-19 for roll); table rows of ROADMAP done-when pass; section 75 golden unchanged.
Edit sites: simStep in view/index-09.txt (the forEach and after it); does not touch applyHit body or shield code.
<<<<<<< ANCHOR view/index-09.txt
  players.forEach(p => {
    if (p.hitstop > 0) { if (p.hitstop === 1) { if (p.diPending) { applyDI(p); p.diPending = false; } if (p.asdiPending) { applyASDI(p); p.asdiPending = false; } } p.hitstop--; return; }
    updateArms(p);
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-09.txt
            applyHit(p, op, ah.dmg, ah.bkb, ang, ah.kbg, { electric: !!ah.electric, move: p.attackType, setKB: ah.setKB });
            if (!p.hitLog) p.hitLog = {};
            p.hitLog[key] = true;
            p.hitThisMove = true;
>>>>>>> ANCHOR
