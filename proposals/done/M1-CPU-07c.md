PROPOSAL: M1-CPU-07c
Lane: Harper | After: none
Why: [READY] 112 (M1-CPU-07b) covers only Stick dthrow combos at 25-50%. Brick (heavy, slower) and Zip (light, floaty) have different throw KB and follow-up windows; a single CPU_DTCOMBO range fails for them. No per-fighter throw table exists in cpuThink.
Change: Add a per-fighter THROW_FOLLOW table (Stick, Brick, Zip) of {throw, minPct, maxPct, follow: 'nair'|'fair'|'uair'} . In the hold branch of cpuThink, if level >= 9 and percent in range for the fighter's preferred throw, force that throw direction. After release, set follow flag; on first airborne update after the throw, press the aerial. Keep Stick's existing short-hop nair for dthrow 25-50.
Data: estimate from Stick probe in M1-CPU-07b (dthrow lands ~87 units, short-hop nair hits in hitstun at 20-50%). For Brick: higher weight so dthrow sends less far (probe needed, expect 60-75 units, full hop fair); Zip: lighter, dthrow farther (~100+), short-hop uair. Owner decision 34a requires system + tables for Stick/Brick/Zip.
Pitfall: do not hardcode only Stick; table lookup by fighter key. Do not aerial during jumpsquat. Levels < 9 unchanged.
Done when: level 10 Brick and Zip each land a true combo (second hit while victim.hitstun > 0) after their preferred throw in the table range in >= 25% of trials; Stick unchanged.
Edit sites: cpuThink hold line and post-throw aerial press in view/index-09.txt; independent of current open CPU items (no shared SEARCH with 06c/07a/04c).
<<<<<<< ANCHOR view/index-09.txt
    // CPU during actions: throw after a short hold (stick direction), mash out of grabs (A press)
    const a = c.action;
    if (a.type === 'hold' && a.t > 15 + Math.floor(Math.random() * 25)) { const k = Math.floor(Math.random() * 4); if (k === 0) cpuStick(inp, c.facing, 0); else if (k === 1) cpuStick(inp, -c.facing, 0); else if (k === 2) cpuStick(inp, 0, -1); else cpuStick(inp, 0, 1); }
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-01.txt
  brick: { name: 'Brick', desc: 'Heavy: hard to launch, hits hard, slow', weight: 125, power: 1.12, walk: 4.3, dash: 7.3, initialDash: 13, full: -16.4, short: -11.2, dj: -14.2, jumpsquat: 6, airJumps: 1, wallJump: false, actions: { roll: { dur: 34, inv: [4, 19] }, spotdodge: { dur: 32, inv: [3, 20] }, runbrake: { dur: 22 }, runturn: { dur: 24 } },
           gravity: 0.8, maxFall: 15.5, fastFall: 19.5, airMax: 4.2, airAccel: 0.48, line: 4.6, head: 17, look: 'square', slideFriction: 0.86,
>>>>>>> ANCHOR

# CI CHECK 2026-12-12T15:12:55-06:00 OK (2 anchors unique, M1-CPU-07c is TODO)
# REVIEWED 2026-12-12T16:34-06:00 -> item 31 (Benjamin, After M1-CPU-07b) (changed: measured every thrower x victim pair on a copy with M1-CPU-07b applied: the follow-up stays the short-hop nair for all three; only the top percent differs, by thrower AND victim -> DTC_RANGE[thrower][victim] replaces DTC_HI in the dice, 2 small blocks; no fair / uair (a uair by C-stick never combos); test section 239)
