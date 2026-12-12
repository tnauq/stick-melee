PROPOSAL: M1-CPU-06a
Lane: Benjamin | After: none
Why: cpuThink has no ledge-hog logic. A level >=6 CPU facing an opponent offstage below the stage top stays on stage instead of running to the near ledge and grabbing it (ROADMAP M1-CPU-06).
Change: In cpuThink, after the recovery/offstage branch and before the normal spacing, if cpuLevelNum() >= 6 && !c.ledge && c.onGround && t.y > stage.y && (t.x < stage.x || t.x > stage.x + stage.w) && actionable(c), then cpuStick toward the near ledge and, once close, jump or drop to grab. Add const LEDGE_HOG_DIST = 40; // estimate.
Data: estimate; Melee CPUs hog ledges vs offstage opponents at mid-high levels (SmashWiki CPU behavior notes).
Pitfall: Do not override an existing ledge hang or recovery; only from on-stage when opponent is clearly offstage low. Keep the random options for when already on ledge.
Done when: On FD, level 9 CPU with opponent doing up-B below the ledge reaches and grabs the near ledge within 60 updates (TODO line in section for M1-CPU-06a).
Edit sites: cpuThink in view/index-09.txt (the main else if branch after recovery). No overlap with open items 13-15.
<<<<<<< ANCHOR view/index-09.txt
  } else if (cpuEnabled && !c.ledge && c.stocks > 0 && t.stocks > 0 && c.hitstop === 0 && c.hitstun === 0 && c.attackFrame === 0 && c.shieldStun === 0 && !c.helpless) {
    const dist = t.x - c.x;
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-08.txt
const COMBO_DI_KB = 100;   // M1-CPU-05: level >= 8 CPUs combo-DI hits weaker than this KB (estimate)
>>>>>>> ANCHOR

# CI CHECK 2026-12-12T03:16:05-06:00 OK (2 anchors unique, M1-CPU-06a is TODO)
# REVIEWED 2026-12-12T04:45:00-06:00 -> Backlog [READY] 104 (rewritten: a walk teeters, so dash off the edge and drift back HOG_DRIFT updates with no jump / up-B; CPU_HOG dice per recovery; the ledge branch holds the ledge while the target is below; index-08 anchor moved off item 14's COMBO_DI_KB line; 5 blocks; test section 224)
