## 2026-12-06T06:28:10-06:00 [IMPLEMENT] SKIPPED M1-CPU-01b1: call site move before physics broke CPU wall-jump recovery checks
- Attempted stage 1 (helpers cpuBlankInput/cpuStick, cpuThink rewrite for DI/ledge/actions/shield/dummies/training modes, call site moved to input phase before physics, ledgeOptions isCpu branch removed, cpuLedgeWait deleted).
- M1-CPU-01b1 TODO lines all PASS after the change.
- check.sh failed: FAIL Haymaker whiffs over a crouching opponent (18); FAIL Item 1: Hard CPU against a wall 100 below the lip with no double jump really kicks off it within 60 frames (kicks 0/8, recovered 8/8, up-B after the kick 0: ...); FAIL M0-HIT-09d: a tumbling Hard CPU (hitstun over) against either wall with no double jump wall-jumps (0/2).
- These wall-jump checks (and the Haymaker) pass on HEAD. Per REVIEW.md, later stages build on this; stopping after one honest attempt rather than retuning.
- Deviation: none (reverted).
- check.sh: OK (after revert)

