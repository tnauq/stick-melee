PROPOSAL: M1-DEF-06c
Lane: Benjamin | After: M1-DEF-06b
Why: After M1-DEF-06b (getup attack), knockdown is still fixed 30 frames for all fighters, and the CPU has no choice during it (always auto-getups). Melee has per-character tech/lying times and CPU chooses getup options.
Change: Add per-fighter knockdown duration via FIGHTERS.actions.knockdown.dur (Stick 30, Brick 36, Zip 24 estimate). In actionInput knockdown branch, if CPU and random < 0.4, choose roll or attack instead of plain getup. In stepAction, after knockdown ends, if no input the auto getup stays.
Data: estimate (owner decision 27). Derived from current ACTIONS.knockdown.dur 30 and weight/traction ratios (Brick heavier longer lie).
Pitfall: (a) keep the held-stick roll from DEF-06a first; (b) CPU choice only when no human input; (c) do not change the auto getup path for no-input.
Done when: knockdown lasts 29/35/23 frames +-1 for Stick/Brick/Zip; CPU in knockdown chooses getupattack or roll ~40% of the time (measured over 20 trials); plain auto getup still happens; G1 G2 G5.
Edit sites: FIGHTERS entries (view/index-01.txt), ACTIONS or actionData (view/index-07.txt), actionInput knockdown (view/index-08.txt). No overlap with current REVIEW items (ATK-02 and DEF-06b edit different lines).
<<<<<<< ANCHOR view/index-07.txt
  knockdown:   { dur: 30 },
  shieldrelease: { dur: 15 },
  getup:       { dur: 22, inv: [1, 20] },
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-08.txt
    else if (inp.attackPressed || inp.specialPressed || inp.jumpPressed || inp.shieldPressed || inp.up) startAction(p, 'getup');
>>>>>>> ANCHOR

# CI CHECK 2026-12-10T14:13:21-06:00 OK (2 anchors unique, M1-DEF-06c is TODO)
