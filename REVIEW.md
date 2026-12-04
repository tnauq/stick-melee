# Stick Melee Review
Reviewed commit: 600ed7b   Review time: 2026-12-04T12:47-06:00
Health: OK (`tools/check.sh` OK, 2153 lines; random-input play 3 CPU levels x 20000 frames + render: 0 throws, 0 NaN)
Tests: 295/295 (node tests/sim.js); TODO 3/12 at 600ed7b, 12/12 with the three new patches applied (check.sh OK, 2165 lines).
DEV_RULES violations since last review: none. 3 commits (`eb57b71` 2152 lines, `a1aa565` 2152, `600ed7b` 2153), one item each, local git (committer implementer@stick-melee.local), index.html never shrank, messages match the diffs, no reviewer-owned file touched; index.html at HEAD is byte-identical to `1909408` + the three reviewer patches. CHANGELOG entries at line 1, one per commit.

## Previous items
| Item | Status | Evidence |
| --- | --- | --- |
| 1. Forward moves miss a target 0-24 in front | VERIFIED (`eb57b71`) | Pinned-target sweep dx -60..120 step 4: ftilt -8..80, fsmash -8..80, nspecial -8..76, sspecial -8..68, dashatk -8..68, fair -8..76, bair -60..8, no gaps. Reach maxima unchanged (jab 68, ftilt 80, fsmash 80, dsmash 72, nspecial 76, utilt 64, dtilt 60). Promoted to `check()` (34). |
| 2. P2 tech roll + Start on pad 2 | VERIFIED (`a1aa565`) | 2P, P2 Slash + ArrowLeft in tumble -> `techroll` dx -77; P1 tech roll dx +77; pad 2 Start: playing -> paused -> playing; pad 1 Start still pauses. Promoted (35). |
| 3. Training reset from the air | VERIFIED (`600ed7b`) | R at y-200 -> `onGround` true, A next frame -> `jab`. Training fuzz (5 modes x 5000 f) passes. Promoted (30c). |
| Play-test (new) | FINDING | Same sweep: jab misses dx 0-4, utilt misses dx 0, **dsmash misses dx -4..4** (a dsmash on an overlapping target whiffs), nair front reach 44 (old backlog 1). -> item 1. |
| Play-test (new) | FINDING (backlog) | `applyHit` sets `victim.attackFrame = 0` but leaves `victim.attackType` set for the whole hitstun (random play: attackType `uspecial` held through 94 frames of hitstun). |

## Changes for the next implementation pass (do in order)
Each item has a reviewer-made patch in `tools/patches/`, generated against `600ed7b` and verified on a scratch copy (all three applied in order: 295/295, TODO 12/12, check.sh OK, 2165 lines). Apply with `git apply --check tools/patches/<file> && git apply tools/patches/<file>`, run `bash tools/check.sh`, commit. If `--check` fails, make the same edits by hand.

### 1. Point-blank gaps (jab, utilt, dsmash) and nair front reach
- Why: `HITBOXES` has no circle near the body for `jab` (hand circle only hits from dx 8), `utilt` (misses dx 0) and `dsmash` (two circles at dx +-40 r 18, so dx -4..4 misses). `nair` is one r 34 circle: front reach 44 (60 before `ac1f6c5`).
- Change: `tools/patches/item1-point-blank-nair.patch`: append `{ joint: 'body', dx: 18, dy: -20, r: 10 }` to `jab`, `{ joint: 'body', dx: 8, dy: -40, r: 14 }` to `utilt`, `{ joint: 'body', dx: 0, dy: 22, r: 18 }` to `dsmash`, `{ joint: 'body', dx: 20, dy: 0, r: 26 }` to `nair`. Existing circles stay first.
- Done when (section 36 TODO "Item 1"): jab and utilt hit at dx 0 and 4, dsmash at dx -8..8; nair front reach >= 56 (patch: 56), back reach 40-60 (patch: 48). Kept: jab max reach 64-80, all reach / KO / haymaker-whiff checks.

### 2. Second stage: Final Destination
- Why: one stage only (`getPlatforms()` always returns main + 3 soft platforms). Backlog #2 since 1909408.
- Change: `tools/patches/item2-fd-stage.patch`: `STAGES = { battlefield, fd }`, `let currentStage` read by `getPlatforms()` (fd = one main platform 900 wide at the same height, centred); `settings.stage` default `'battlefield'`; title row `m-stage` cycles the stage; `startMatch` sets `currentStage` from `settings.stage` before `restartMatch()`. `currentStage` is a separate `let` because `settings` is declared after the first `getPlatforms()` call (TDZ).
- Done when (section 37 TODO "Item 2"): default `battlefield`; `m-stage` toggles bf -> fd -> bf with a label change; fd = 1 platform, w >= 860, centred; spawn grounded and a `resize` keeps fd; fd right ledge grabbable; Hard CPU recovers from 150 out / 80 below 7/10+ (patch: 10/10); fd fuzz 3000 f: no throw/NaN, still fd after restarts. Kept: battlefield has 4 platforms, main 720.

### 3. Melee ledge rules: hang limit, slow getups at 100%+
- Why: `ledgeOptions` has no hang limit (a player can hang forever) and getup/roll/attack are the same speed at any percent.
- Change: `tools/patches/item3-ledge-rules.patch`: `LEDGE_HANG_MAX = 300`, `LEDGE_SLOW_EXTRA = 20`; at `ledgeT >= 300` the option is `'drop'` with `noLedgeT = 30`; ledge actions start with `dur: ACTIONS[type].dur + (p.hp >= 100 ? 20 : 0)`; the ledge-attack hit window becomes `a.t >= a.dur - 16 && a.t <= a.dur - 13` (same frames 24-27 below 100%).
- Done when (section 38 TODO "Item 3"): idle hang still on the ledge at ~290 frames, dropped by 305 with noLedgeT >= 25; getup `dur` 30 at 50%, 50 at 120%, both end standing on stage; ledge attack at 120% hits a target 50 in for 8. Kept: all section 11 ledge tests (getup, roll, attack, jump, occupied ledge, regrab intangibility).

## Backlog (not this pass, in priority order)
1. `applyHit`: clear `victim.attackType` (and `heavy`, `chargeMult`) together with `attackFrame = 0`; check render/CPU code that reads `attackType` without `attackFrame`.
2. Unique movesets: at least 2 different specials and 1 different smash per fighter.
3. Per-stage blast zones and camera (fd is wider: check the camera still shows both edges at 844x390).
4. Wall/ceiling techs and wall jumps on the main stage sides.
5. Music: a short synthesized loop per stage, separate volume from SFX.
6. Gamepad menu navigation (stick/D-pad + A on the title-screen options and the pause menu) and key/button remapping.
7. Split `index.html` into modules **only** together with a harness update by the reviewer in the same cycle.

## Rules for the implementer
- Read DEV_RULES.md first. Targeted edits only, never rewrite whole files. Run `bash tools/check.sh` before every commit; if it fails, commit nothing.
- One commit per item, only when complete; the message must describe the actual diff.
- Don't edit tests/, tools/, REVIEW.md, GDD.md or DEV_RULES.md. Prepend to CHANGELOG.md, never rewrite it.
