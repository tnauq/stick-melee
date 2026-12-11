PROPOSAL: M1-CPU-03
Lane: Lucas | After: none
Why: damage dealt per minute vs idle Stick is not monotonic across L1-L10 (measured values not strictly rising); tech and recovery rates also need level scaling for the done-when.
Change: Scale the attack dice (0.058 * cpuLv().aggro) and tech dice by a small per-level multiplier so higher n deals ~5% more damage and techs more. Keep reactFrames and existing structure.
Data: estimate; adjust until L1 ~340 to L10 ~550 rising.
Pitfall: section 19 KO table and existing CPU checks must stay green; only when !dummy && cpuEnabled.
Done when: tech rate, recovery success and damage/min vs idle all satisfy level n+1 >= n (5% tol).
Edit sites: the random attack and tech lines in cpuThink (index-09.txt).
<<<<<<< ANCHOR view/index-09.txt
    if (Math.random() < 0.018 && c.onGround && ad > 70 && ad < 220) {
      const full = Math.random() >= 0.55; inp.jump = inp.jumpPressed = true; M.jumpHold = full ? c.s.jumpsquat + 2 : 0;
    }
>>>>>>> ANCHOR

# CI CHECK 2026-12-11T12:16:27-06:00 OK (1 anchors unique, M1-CPU-03 is TODO)
# REJECTED 2026-12-11T13:05-06:00 by reviewer: no concrete change ('scale the dice by a small multiplier ... adjust until'), and the anchor is the jump dice, not the attack dice. Measured at d7a0cbf over 8 seeds x 3600 frames: damage to an idle Stick L1..L10 = 1570 1585 1726 1985 1871 2046 2248 2254 2179 2223, only L4->L5 breaks 5%; the reviewer first fixes the measurement (seed-robust), then specifies. Not for Harper until listed in 'Next for Harper'.
