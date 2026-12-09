ITEM: SKIPPED M1-CPU-01b1
CHANGELOG:
- Skipped: the Change says "exactly the 8 steps of item 1 in review bb20f51 (`git show bb20f51:REVIEW.md` ...)". Implementer has no shell and cannot run git show or read the old review. This matches pre-filed F1 (blocker for the Benjamin lane; 4th pass with no edit file).
- Current code (from view/ chunks): cpuThink still writes c.vx / startAction / c.shielding directly and calls wallJump(c)/startAttack; ledgeOptions has the else if (isCpu(p)) branch; simStep sets p.cpuLedgeWait and the CPU call is after the 2P block in the physics phase.
- Needs the reviewer to rewrite items 1-3 so each is self-contained in REVIEW.md: no git commands, quote every SEARCH anchor character-for-character, name the view/index-NN.txt chunk it is in, and keep each item to at most ~8 SEARCH/REPLACE blocks.
- No SEARCH/REPLACE blocks submitted; a partial rewrite would risk G1/G2 failures without the exact steps.
- Deviation: none (item skipped pending self-contained spec)
