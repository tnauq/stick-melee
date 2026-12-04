# Stick Melee Review
Reviewed commit: 526436b   Review time: 2026-12-04T14:48-06:00
Health: OK (`tools/check.sh` OK, 2165 lines; random play 2 stages x 3 CPU levels x 3 fighters x 8000 frames at 844x390 + render: 0 throws, 0 NaN)
Tests: 308/308 (node tests/sim.js); TODO 1/10 at 526436b, 10/10 with the three new patches applied (2176 lines).
DEV_RULES violations since last review: none. 3 commits (`9afb0cf` 2153 lines, `0bb904e` 2162, `526436b` 2165), one item each, local git (implementer@stick-melee.local), index.html never shrank, messages match the diffs, no reviewer-owned file touched. index.html at HEAD is byte-identical to `600ed7b` + the three reviewer patches. CHANGELOG entries at line 1, one per commit.

## Previous items
| Item | Status | Evidence |
| --- | --- | --- |
| 1. Point-blank gaps + nair reach | VERIFIED (`9afb0cf`) | jab/utilt hit dx 0 and 4, dsmash dx -8..8; nair front 56, back -48; jab max reach 64-80 kept. Promoted to `check()` (36). |
| 2. Final Destination stage | VERIFIED (`0bb904e`) | default battlefield; `m-stage` bf -> fd -> bf, label "Battlefield" -> "Final Dest."; fd = 1 platform 350+900; spawn grounded, resize keeps fd; right ledge grabbable; Hard CPU recovers 10/10; fd fuzz clean. Camera `VIEW` x 200-1400 shows both fd edges (350/1250). Promoted (37). |
| 3. Ledge hang limit + slow options at 100%+ | VERIFIED (`526436b`) with a visual bug | hanging at 290, dropped by 305, noLedgeT 25; getup dur 30/50; ledge roll 40/60 ends 90 in; ledge attack at 120% hits for 8. **But** at 120% the hit lands on frame 43 while the kick pose and trail (`poseFor` case `'ledgeattack'`, `swinging` in the trail code) still run on frames 22-29: the opponent is hit by a retracted leg 14 frames after the kick. -> item 2. Promoted (38). |
| Play-test (new) | FINDING | The GDD "fsmash from center KOs at 80-110% (now 90%)" was measured with an idle victim. At 90% the victim lands on stage at x 1192, slides off the edge (bf main ends 1160) and falls. With a recovering Hard CPU victim the real value is **115% on bf, 110% on fd** (charged 75, usmash 145). Test fixed (section 19 now uses the Hard CPU victim); -> item 1. |
| Backlog 1 (stale `attackType` in hitstun) | still present, low impact | Random play: 6520 frames with hitstun > 0, `attackType` set, `attackFrame` 0. All readers found (`AIR_LANDING_LAG` check, `applyHit` bair/special colour, trail) are guarded by `attackFrame` or run after `startAction`, which clears it. Kept in backlog. |

## Changes for the next implementation pass (do in order)
Each item has a reviewer-made patch in `tools/patches/`, generated against `526436b` and verified on a scratch copy (all three applied in order: 308/308, TODO 10/10, random play 144000 frames clean, 2176 lines). Apply with `git apply --check tools/patches/<file> && git apply tools/patches/<file>`, run `bash tools/check.sh`, commit. If `--check` fails, make the same edits by hand.

### 1. Fsmash KO% against a recovering opponent: 115% -> 100%
- Why: `koPercent` (section 19) now lets the victim recover as the Hard CPU. Measured at 526436b: fsmash 115% bf / 110% fd (target 90-110 on both), charged 75, usmash 145.
- Change: `tools/patches/item1-fsmash-kbg.patch`: in `attacks`, `fsmash` `kbg: 110` -> `kbg: 120`. Nothing else.
- Done when (section 19 TODO "Item 1"): fsmash KOs 90-110% on battlefield and fd (patch: 100/100). Kept: charged 60-85 (patch: 65), usmash 120-160 (145), jab never KOs, Zip < Stick < Brick (patch: 85/100/125).

### 2. Slow ledge attack: draw the kick on the hit frames
- Why: at 100%+ `ledgeOptions` adds 20 frames and the hit moved to `a.dur - 16 .. a.dur - 13` (frames 44-47 at 120%), but `poseFor` case `'ledgeattack'` (`a.t < 22`, `kick = a.t <= 30`) and the `swinging` trail check (`a.type === 'ledgeattack' && a.t >= 22 && a.t <= 30`) use fixed frames. Measured at 120%: hit frame 43, swing frames 21-28.
- Change: `tools/patches/item2-ledgeattack-kick.patch`: both places use `lt = a.t - (a.dur - 40)` instead of `a.t` (below 100% `lt === a.t`, so nothing changes there).
- Done when (section 39 TODO "Item 2"): at 50% and 120% the hit frame is inside the swing frames (patch: 23 in 21-28, 43 in 41-48); at 120% the swing starts on frame 40+, at 50% on 21-22.

### 3. Unique moves for Brick and Zip (2 specials + 1 smash each)
- Why: all three fighters share one move table; they differ only in physics and `power`. Backlog #2 since 1909408.
- Change: `tools/patches/item3-unique-moves.patch`: `FIGHTERS.brick.moves = { sspecial: { startup: 10, active: 5, dmg: 15, bkb: 35, kbg: 85, selfVel: 8 }, dspecial: { startup: 8, dmg: 13, kbg: 80, stomp: 20 }, fsmash: { startup: 10, dmg: 19, kbg: 115 } }`; `FIGHTERS.zip.moves = { nspecial: { startup: 5, recovery: 10, dmg: 6, kbg: 60 }, uspecial: { startup: 3, dmg: 5, rise: 21 }, usmash: { startup: 4, dmg: 11, bkb: 30, kbg: 150 } }`; `atkData(p)` merges `p.s.moves[p.attackType]` over `attacks[type]` before heavy/charge/power. Stick has no `moves`.
- Done when (section 40 TODO "Item 3"): Stick damage unchanged (sspecial 12, fsmash 16, usmash 14, nspecial 10); Brick side-B 17 dmg and first hit 3+ frames after Stick's (patch: 11 vs 7); Brick fsmash 21 dmg, 3+ frames later (11 vs 8); Brick ground down-B 15; Zip neutral-B 5 dmg, 3+ frames earlier (6 vs 9); Zip usmash 10 dmg, 2+ frames earlier (5 vs 7); Zip up-B rises 1.4x+ Stick's (324 vs 192). Kept: 9-matchup fuzz clean.

## Backlog (not this pass, in priority order)
1. Distinct visuals for the unique moves (Brick shoulder-charge pose, Zip up-B spin) so Pillar 3 holds; trail colour stays B-pink.
2. Wall/ceiling techs and wall jumps on the main stage sides.
3. Gamepad menu navigation (stick/D-pad + A on the title-screen options and the pause menu) and key/button remapping.
4. Music: a short synthesized loop per stage, separate volume from SFX.
5. `applyHit`: clear `victim.attackType`, `heavy`, `chargeMult` with `attackFrame = 0` (no measured effect today, see above).
6. Split `index.html` into modules **only** together with a harness update by the reviewer in the same cycle.

## Rules for the implementer
- Read DEV_RULES.md first. Targeted edits only, never rewrite whole files. Run `bash tools/check.sh` before every commit; if it fails, commit nothing.
- One commit per item, only when complete; the message must describe the actual diff.
- Don't edit tests/, tools/, REVIEW.md, GDD.md or DEV_RULES.md. Prepend to CHANGELOG.md, never rewrite it.
