PROPOSAL: M1-CPU-06b
Lane: Harper | After: none
Why: cpuThink neutral branch (view/index-09.txt) has offstageThreat / recovering but never jumps offstage for a fair/bair when the opponent is offstage above the stage top. Level >= 8 should edgeguard with an aerial, keeping a double jump left (no SD).
Change: In the neutral branch of cpuThink, after the existing offstageThreat check, if cpuLevelNum() >= 8 && !c.onGround && view && !view.onGround && view.y < stage.y && (view.x < stage.x || view.x > stage.x + stage.w) && c.jumps >= 1, then jump toward the target and press attack with stick toward it (fair/bair). Use a dice (estimate 0.4) so it is not every update. Build on the existing deepOff / offstageThreat lines.
Data: estimate 0.4 chance per update (derived from typical Melee edgeguard frequency; no exact table found). Keep at least 1 jump for recovery.
Pitfall: do not jump if jumps === 0 or if already below stage bottom (self-destruct risk); do not override the recovery branch when the CPU itself is offstage.
Done when: on FD, opponent drifting back 120 units off the ledge and 40 above the stage top, a level 9 CPU jumps off and lands a fair or bair at least 15/40 times, never loses a stock in 240 updates, and keeps a double jump when it returns.
Edit sites: cpuThink neutral branch only (index-09); does not touch lines used by items 13, 14, 17-19.
<<<<<<< ANCHOR view/index-09.txt
    const deepOff = view && !view.onGround && (view.x < stage.x - 5 || view.x > stage.x + stage.w + 5);
    const offstageThreat = view && !view.onGround && (view.x < stage.x + 25 || view.x > stage.x + stage.w - 25);
    const recovering = view && (view.attackType === 'uspecial' || (view.vy && view.vy < -2 && !view.onGround));
>>>>>>>
<<<<<<< ANCHOR view/index-09.txt
    if (ad > 190 || offstageThreat || recovering || deepOff) cpuStick(inp, dir, 0);
>>>>>>> ANCHOR
