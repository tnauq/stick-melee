PROPOSAL: M1-CPU-06b
Lane: Harper | After: none
Why: cpuThink's recovery and neutral branches only recover or approach; a level >= 8 CPU never jumps offstage with fair/bair when the opponent is offstage above the stage top (ROADMAP M1-CPU-06: jump out with an aerial, keep double jump, no self-destruct). Measured gap: no edgeguard aerial path.
Change: in cpuThink, after the offstage recovery check, if cpuLevelNum() >= 8 && !c.onGround && c.jumps >= 2 && view && !view.onGround && view.y < stage.y && Math.abs(view.x - stage.x) > 40 (or symmetric for right), set inp.jumpPressed if on stage, then choose fair or bair toward the target (cpuStick toward, attackPressed). Build on existing deepOff / offstageThreat. Keep jumps >= 1 after the jump.
Data: estimate (Melee CPU edgeguard aerial frequency ~30-50% at high level from community observations; no exact SmashWiki number found). Stage top is stage.y.
Pitfall: do not jump if jumps < 2 (would SD); do not attack if already in attack; use view for delayed reaction.
Done when: on FD, opponent 120 off ledge drifting back, 40 above stage, level 8-10 CPU jumps out and lands fair or bair within 60 updates in >= 20/40 trials, never loses a stock in 100 trials.
Edit sites: cpuThink in view/index-09.txt (the offstage or neutral branch; no overlap with item 14 or 18 lines).
<<<<<<< ANCHOR view/index-09.txt
  } else if (cpuEnabled && cpuOffstage && c.stocks > 0 && c.hitstop === 0 && c.hitstun === 0) {
    // Recovery: drift toward the stage, double jump when falling, then up-B (heavy if deep).
    const toStage = c.x < stage.x + stage.w / 2 ? 1 : -1;
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-09.txt
    const deepOff = view && !view.onGround && (view.x < stage.x - 5 || view.x > stage.x + stage.w + 5);
    const offstageThreat = view && !view.onGround && (view.x < stage.x + 25 || view.x > stage.x + stage.w - 25);
>>>>>>> ANCHOR

# CI CHECK 2026-12-12T06:18:32-06:00 OK (2 anchors unique, M1-CPU-06b is TODO)
# REVIEWED 2026-12-12T08:55:00-06:00 -> Backlog [READY] 108 (rewritten: ground branch runs to the edge and short-hops (a full hop flies over), air branch before the recovery branch with EDGEAIR_T 24 / EDGEAIR_X 140; the draft's airborne jump test (c.jumps >= 2 after a ground jump) never held and it read view.onGround; dice CPU_EDGEAIR; test section 228)
