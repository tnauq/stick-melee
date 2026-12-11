PROPOSAL: M1-CPU-05
Lane: Benjamin | After: none
Why: In cpuThink, the DI block applies a fixed away stick when cpuLv().di is true and the CPU is in hitstun. Melee CPUs use level-dependent survival DI (perpendicular to the knockback vector, biased toward stage center), combo DI (away from the opponent's follow-up), and SDI on multi-hit moves, with probabilities that rise with level.
Change: Replace the fixed DI with level-scaled choices. Survival DI probability starts at 0 for levels 1-3 and rises linearly to 1.0 at level 10. At level >= 8 add combo DI (stick away from view.x). At level >= 6 on multi-hit (view.attackFrame in active multi-hit window) apply SDI in the survival direction. Keep the existing away calculation as the survival base.
Data: estimate (GDD deviations). Derived from typical Melee CPU behavior descriptions on SmashWiki (CPU levels affect DI quality and frequency; no exact table found). Survival base direction uses the same away logic already present.
Pitfall: Do not change the live `dist`/`ad`/`dir` spacing reads or the recovery/knockdown branches. Do not add `|| t` fallbacks. Keep the existing dice rates elsewhere unchanged. The DI stick must still be set only when in hitstun.
Done when: A level-10 CPU survives an fsmash to at least 10 percentage points higher than a level-1 CPU before KO (section-style check against a fixed RNG stream). Existing CPU-level checks (section 124) and CPU fuzz keep passing.
Edit sites: cpuThink in view/index-09.txt (the DI block only). No shared lines with the current REVIEW items M1-CPU-02 (delay/view) or M1-ATK-09 (clank/simStep).
<<<<<<< ANCHOR view/index-09.txt
  if (!dummy && cpuEnabled && cpuLv().di && c.hitstun > 0) {
    const away = (view && view.x) ? (c.x < view.x ? -1 : 1) : (c.x < stage.x + stage.w / 2 ? 1 : -1);
    cpuStick(inp, away, -0.7);
  }
>>>>>>> ANCHOR

# CI CHECK 2026-12-10T23:15:03-06:00 OK (1 anchors unique, M1-CPU-05 is TODO)
# REVIEWED 2026-12-11T00:45-06:00 -> item 6 (Benjamin) (survival DI = perpendicular to the launch toward the stage centre, rolled once per hit, not from view.x; combo DI rule KB < 100; SDI dropped: no multi-hit moves exist; tests section 189 incl. the ROADMAP KO-% line)
