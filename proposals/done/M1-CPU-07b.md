PROPOSAL: M1-CPU-07b
Lane: Harper | After: none
Why: Measured at 74448ec (Stick on Stick, FD, victim 45%): dthrow hits frame 8, thrower actionable frame 28, victim lands frame 34 at 87-90 units away with 8 frames of hitstun left. No jump-out aerial (short/full hop uair/nair/fair) combos (0/36 probes). ROADMAP M1-CPU-07: a level-10 Stick CPU lands a 2+ hit true combo after a dthrow at 30-60% in >= 30%.
Change: In cpuThink's action branch (`if (a.type === 'hold'`), for cpuLevelNum() >= 9 and opponent percent 30-60, force stick down for dthrow. After the throw releases, set a short follow flag; in the neutral branch, if flag and ad < 100 and onGround, dash toward and ftilt (or jab) to reach before hitstun ends. True combo checked by victim.hitstun > 0 at second hit or training.combo >= 2.
Data: estimate from the 74448ec probe (dash + ftilt reaches; aerials do not). No exact Melee frame data for Stick (original fighter).
Pitfall: do not use aerial follow-ups; the window is too short. Keep the random for other throws when not in the percent range. Levels < 9 unchanged.
Done when: level 10, 30-60% victim: >= 30% of trials get a true combo (second hit while hitstun > 0) after dthrow. Level 8 < 10%.
Edit sites: cpuThink hold line (view/index-09.txt) and neutral attack choice; independent of open items 21-24 (no shared SEARCH lines).
<<<<<<< ANCHOR view/index-09.txt
    // CPU during actions: throw after a short hold (stick direction), mash out of grabs (A press)
    const a = c.action;
    if (a.type === 'hold' && a.t > 15 + Math.floor(Math.random() * 25)) { const k = Math.floor(Math.random() * 4); if (k === 0) cpuStick(inp, c.facing, 0); else if (k === 1) cpuStick(inp, -c.facing, 0); else if (k === 2) cpuStick(inp, 0, -1); else cpuStick(inp, 0, 1); }
>>>>>>> ANCHOR

# CI CHECK 2026-12-12T09:20:56-06:00 OK (1 anchors unique, M1-CPU-07b is TODO)
# REVIEWED 2026-12-12T12:50-06:00 -> Backlog [READY] 112 (core wrong: dash + ftilt never combos at HEAD, the victim lands 85-93 away; a short-hop aerial does at 20-50 %, none from 55 % (knockdown). Rewritten: one dice per grab CPU_DTCOMBO by level 9-10, target 25-50 %, down-throw, short hop toward, nair on the first airborne update; test section 235)
