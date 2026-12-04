# Stick Melee Review
Reviewed commit: 1909408   Review time: 2026-12-04T10:48-06:00
Health: OK (`tools/check.sh` OK, 2152 lines; random-input play 3 levels x 20000 frames + render: 0 throws, 0 NaN)
Tests: 288/288 (node tests/sim.js); TODO 0/5 at 1909408, 5/5 with the three patches applied (check.sh OK, 2153 lines).
DEV_RULES violations since last review: none. 3 commits (`ad08ea1` 2108 lines, `ac1f6c5` 2130, `1909408` 2152), one item each, index.html never shrank, messages match the diffs, no reviewer-owned file touched; index.html at HEAD is byte-identical to `cd8ab28` + the three reviewer patches. Process note: CHANGELOG entries were inserted above the `# Stick Melee Changelog` title and the hitbox commit is logged twice (10:21 and 10:24); DEV_RULES.md now says top of file, once per commit.

## Previous items
| Item | Status | Evidence |
| --- | --- | --- |
| 1. CPU engages an idle player | VERIFIED (`ad08ea1`) | Idle P1, 1800 f: attacks 31/39/38, damage 199/238/224 (Easy/Normal/Hard). KO %, tech-rate and fuzz checks still pass. Promoted to `check()` (26b). |
| 2. Hitbox rewrite part B | VERIFIED (`ac1f6c5`), with a regression | All 17 attacks have `hitboxes`; none active in startup; hitTest data-driven (jab with `hitboxes = []` misses point-blank); ftilt circle <= 22.0 from the fist; mirrors with facing; overlay render OK; reach jab 68 / ftilt 82 / fsmash 82 / dsmash 72 / nspecial 76 / utilt 64 / dtilt 60; KO 90/75/145 %. Promoted (29, 29c). **Regression** (play-test sweep of pinned targets at dx 0-120): ftilt now misses targets 4-24 in front (was 4-84 before), fair/nspecial/sspecial/dashatk miss 4-12, bair 4-16 behind, fsmash 4-8. Players walk through each other (min distance 0.8 when walking into an idle P2), so this matters. -> item 1. |
| 3. Local 2-player versus | VERIFIED (`1909408`), with 2 gaps | players defaults 1, `m-players` toggles; arrows move only P2 (-156) and KeyD only P1 (+104); Comma/KeyJ jab the right player; idle P2 with CPU on: 0 moves/attacks/shields in 600 f; 1P arrows still move P1; training ignores 2P; pad 2 stick/button 0 drive only P2; "P2 WINS!" / "P1 WINS!"; 2P fuzz clean; P2 ledge getup by input works. Promoted (33). **Gaps**: P2 shield + left in tumble lands in a neutral `tech` (dx 0), never a `techroll` (`onLand`: `const dir = p.id === 0 ? ...`); Start on the second pad is ignored (`pollPadButtons` has `break;` after the first pad). -> item 2. |
| Backlog 1. Training reset from the air | NOT ATTEMPTED | still `onGround = false` after R in the air, the next A press is dropped. -> item 3. |

## Changes for the next implementation pass (do in order)
Each item has a reviewer-made patch in `tools/patches/`, generated against `1909408` + the earlier items and verified on a scratch copy (all three applied: 288/288, TODO 5/5, check.sh OK, 2153 lines). Apply with `git apply --check tools/patches/<file> && git apply tools/patches/<file>`, run `bash tools/check.sh`, commit. If `--check` fails, make the same edits by hand.

### 1. Forward moves miss a target standing 0-24 units in front
- Why: in `HITBOXES` the forward moves only have a fist circle, which sits 40+ units out on the first active frame (ftilt fist at x+40, r 14). Measured: ftilt misses dx 0-24, fair/nspecial/sspecial/dashatk 0-12 (hit from 4 before `ac1f6c5`), bair 0-16 behind, fsmash 0-8.
- Change: `tools/patches/item1-close-range.patch`: append `{ joint: 'body', dx: 16, dy: -20, r: 12 }` to the `ftilt`, `fair`, `nspecial`, `sspecial`, `fsmash` and `dashatk` lists and `{ joint: 'body', dx: -16, dy: -20, r: 12 }` to `bair`, after the fist circle (the fist stays first).
- Done when (section 34 TODO "Item 1"): ftilt/fsmash/nspecial/sspecial/dashatk/fair hit a pinned target at dx 0, 8, 16, 24 and bair at 0, -8, -16, -24; all 7 lists have 2+ circles. Kept: reach maxima (jab 68, ftilt 82, fsmash 82 ...), nothing hits from 110+, haymaker still whiffs over crouch/slide, KO 90/75/145 %.

### 2. 2-player: P2 tech roll and P2's Start button
- Why: `onLand`: `const dir = p.id === 0 ? Math.sign(...) : (cpuTech ? random : 0)`, so a human P2 always techs in place (measured: Slash + ArrowLeft before landing -> `tech`, dx 0; P1 gets `techroll`, dx 77). `pollPadButtons` breaks after the first pad, so pad 2's Start never pauses.
- Change: `tools/patches/item2-p2-tech-start.patch`: in `onLand` add `const human = p.id === 0 || isTwoP();` and use `human ? Math.sign(...) : (cpuTech ? ... : 0)`; in `pollPadButtons` delete the `break;` line so Start on any connected pad counts.
- Done when (section 35 TODO "Item 2"): 2P, P2 shield + left in tumble -> `techroll`, dx < -40; pad 2 Start: playing -> paused -> playing. Kept: P1 tech roll right (dx > 40), pad 1 Start pauses, title Start test, CPU tech rate Hard vs Easy.

### 3. Training reset from the air leaves P1 airborne for a frame
- Why: `trainingReset()` calls `resetPositions()` but leaves `onGround = false` from the air; the A press on the next frame is dropped (TODO 30c: onGround after R = false, attackType = null).
- Change: `tools/patches/item3-training-air-reset.patch`: after `resetPositions();` in `trainingReset` add `players.forEach(p => { p.onGround = true; p.wasGround = true; p.landT = 0; p.lcancelT = 0; p.techT = 0; });`.
- Done when (section 30c TODO "Item 3"): R while airborne -> `onGround` true, and A on the next frame starts a jab. Kept: training fuzz (5 modes x 5000 f), R mid-grab / mid-roll tests.

## Backlog (not this pass, in priority order)
1. Nair front reach fell from 60 to 44 with the hitbox rewrite (r 34 circle); jab misses a target 0-4 units in front. Decide targets in GDD.md, then tune.
2. Second stage: Final Destination-style (no platforms) with a stage pick on the title screen. Blast zones and camera per stage.
3. Unique movesets: at least 2 different specials and 1 different smash per fighter.
4. Ledge rules from Melee: hang limit, slower getup options above 100%, ledge-hog test.
5. Wall/ceiling techs and wall jumps on the main stage sides.
6. Music: a short synthesized loop per stage, separate volume from SFX.
7. Gamepad menu navigation (stick/D-pad + A on the title-screen options and the pause menu) and key/button remapping.
8. Split `index.html` into modules **only** together with a harness update by the reviewer in the same cycle.

## Rules for the implementer
- Read DEV_RULES.md first. Targeted edits only, never rewrite whole files. Run `bash tools/check.sh` before every commit; if it fails, commit nothing.
- One commit per item, only when complete; the message must describe the actual diff.
- Don't edit tests/, tools/, REVIEW.md, GDD.md or DEV_RULES.md. Prepend to CHANGELOG.md, never rewrite it.
