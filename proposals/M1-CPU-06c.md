PROPOSAL: M1-CPU-06c
Lane: Lucas | After: none
Why: section (new): a level >= 7 CPU does not punish an opponent hanging on the ledge. In cpuThink neutral branch (view/index-09.txt), when t.ledge is true the CPU still approaches as normal or reacts to offstageThreat, never waiting 40-80 units in to attack the getup/roll end position (ROADMAP M1-CPU-06 "stand and punish the ledge getup").
Change: in the neutral branch of cpuThink, after the movement/jump dice and before the soft-platform drop, add a check: if (cpuLevelNum() >= 7 && t.ledge && c.onGround) { const corner = ledgeSide(t) < 0 ? stage.x : stage.x + stage.w; const ideal = corner + -ledgeSide(t) * 60; cpuStick(inp, Math.sign(ideal - c.x) || 1, 0); if (Math.abs(c.x - ideal) < 25 && Math.random() < 0.15) { cpuStick(inp, Math.sign(t.x - c.x) || 1, 0); inp.attackPressed = true; } } // M1-CPU-06c: wait ~60 in, attack getup/roll
Data: 40-80 units estimate (GDD deviations; closest to LEDGE_COVER_X=90); 0.15 attack chance estimate from existing aggro dice.
Pitfall: do not override the recovery or ledge (own) branches; only in the final neutral else-if; use existing stage / ledgeSide / t.ledge.
Done when: a test with training dummy on the ledge (cpuMode stand, human hangs): level 7+ CPU stays 40-80 from the corner for >= 30 updates and lands an attack (jab/ftilt) within 80 updates of the dummy leaving by getup or roll; level 5 never.
Edit sites: only the neutral branch of cpuThink (view/index-09.txt); no overlap with open items 21/22 (their anchors are dummy branch and later comment).
<<<<<<< ANCHOR view/index-09.txt
    if (ad > 190 || offstageThreat || recovering || deepOff) cpuStick(inp, dir, 0);
    else if (ad > 70) cpuStick(inp, dir * 0.5, 0);   // walk (below STICK.smash: no dash; below 0.8: teeters at edges)
    else if (c.onGround && c.facing !== dir) cpuStick(inp, dir * 0.5, 0);   // turn toward the target
    if (Math.random() < 0.018 && c.onGround && ad > 70 && ad < 220) {
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-09.txt
    // M1-CPU-01b2b: target below while standing on a soft platform: flick the stick down to drop through (no jump, no attack this update)
    if (c.onGround && c.onSoft && t.y > c.y + 30 && ad < 160 && !inp.jumpPressed && Math.random() < 0.1) { cpuStick(inp, 0, 1); inp.dropFlick = true; }
>>>>>>> ANCHOR
