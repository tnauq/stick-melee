PROPOSAL: M1-EDGE-12
Lane: Benjamin | After: M1-ATK-10
Why: hit testing and apply happen inside the per-player loop in simStep, so slot order affects when hitboxes are tested (P1 may be in hitstop before its hitbox is checked). ROADMAP requires hit TEST after every player has stepped so positions are post-step for all.
Change: after the per-player forEach in simStep, collect active hitboxes from all attackers (post-step positions), test against victims using current x/y and hbPrev for swept, queue via the M1-ATK-10 queueHit. Update hbPrev at end of each player's step. hitLog set when queued. Apply queue as in item 2. Do not test inside the loop.
Data: estimate; Melee tests hitboxes after all movement of the frame.
Pitfall: do not double-apply hits; clear the queue properly. Swept must use previous frame positions. Do not break clankCheck which runs before the loop.
Done when: roll intangibility matches for both slots (frames 4-19); ROADMAP table rows for roll start, ledge grab, landing pass; golden frame data unchanged.
Edit sites: simStep in view/index-09.txt only; does not overlap M1-EDGE-21 or M1-ATK-10 once applied.
<<<<<<< ANCHOR view/index-09.txt
  players.forEach(p => {
    if (p.hitstop > 0) { if (p.hitstop === 1) { if (p.diPending) { applyDI(p); p.diPending = false; } if (p.asdiPending) { applyASDI(p); p.asdiPending = false; } } p.hitstop--; return; }
    updateArms(p);
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-09.txt
  if (gameMode !== 'training' && matchState === 'playing') {
>>>>>>> ANCHOR

# CI CHECK 2026-12-11T15:15:36-06:00 OK (2 anchors unique, M1-EDGE-12 is TODO)
# REVIEWED 2026-12-11T16:45-06:00 -> item 1 (rewritten: the hitbox list is snapshot in the loop because attackFrame / attackType change after the test point; hbPrev stays where it is; stepAction hits (getup attack, slide, ledge attack) queued too; section 201 tests)
