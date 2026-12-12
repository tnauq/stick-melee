PROPOSAL: M1-CPU-06c
Lane: Lucas | After: none
Why: In cpuThink (view/index-09.txt), when the opponent is on the ledge (t.ledge), the CPU treats it like a grounded target and approaches or attacks from the neutral branch without specific positioning to punish the getup/roll. No dedicated logic for standing 40-80 units in and attacking the end position of getup/roll.
Change: In the main neutral branch of cpuThink, after computing dist/ad/dir, if cpuLevelNum() >= 7 && t.ledge && !c.ledge && c.onGround, compute the ledge corner, set desired position 40-80 units toward stage center from the corner, stick toward that position if not there, and if close enough and opponent ledgeT high, attack (ftilt or grab) toward the expected getup spot. Use estimate distances from ROADMAP.
Data: 40-80 units estimate from typical Melee ledge trap spacing (SmashWiki ledge trapping, no exact numbers found). Attack on ledgeT > 40 estimate for getup timing.
Pitfall: Overriding the recovery or self-ledge branch; must check !c.ledge and only in neutral. Don't jump offstage.
Done when: With a training dummy on the ledge (section to be added), level >=7 CPU positions 40-80 in and attacks within 60 updates of dummy starting getup; level 6 does not specially position. No self-destruct.
Edit sites: cpuThink in view/index-09.txt (neutral branch after dist computation). Does not overlap M1-CPU-10f (dummy modes) or M1-CPU-04b (dash-dance in same branch but different condition).
<<<<<<< ANCHOR view/index-09.txt
    const dist = t.x - c.x;
    const ad = Math.abs(dist);
    const dir = Math.sign(dist) || 1;
    if (M.jumpHold > 0) { M.jumpHold--; inp.jump = true; }
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-09.txt
  } else if (cpuEnabled && c.ledge && !c.action) {
    if (M.ledgeWait < 0) M.ledgeWait = 10 + Math.floor(Math.random() * 30);
    const corner = ledgeSide(c) < 0 ? stage.x : stage.x + stage.w;   // M1-CPU-09a: the ledge corner; the stage is on the -ledgeSide(c) side
>>>>>>> ANCHOR

# CI CHECK 2026-12-12T08:20:24-06:00 OK (2 anchors unique, M1-CPU-06c is TODO)
# REVIEWED 2026-12-12T08:55:00-06:00 -> Backlog [READY] 109 (rewritten: wait LEDGE_PUNISH_X 62 in, read the option through the reactFrames view (new act field), down-smash with 8 intangible frames left; the draft's ftilt on ledgeT > 40 would hit the intangibility; dice CPU_LPUNISH; test section 229. Note: this file was edited after creation (26bb31d): redraft as <ID>-2.md instead)
