# Stick Melee Review
Reviewed commit: cd8ab28   Review time: 2026-12-04T09:51-06:00
Health: OK (blocker fixed: training no longer freezes; `tools/check.sh` OK, 2108 lines; versus + training fuzz clean)
Tests: 257/257 (node tests/sim.js); TODO 4/20 at cd8ab28 (Part B prints 3 lines until `activeHitboxes` exists; 29/30 with all three patches applied, the 1 left is Backlog 1).
DEV_RULES violations since last review: none. 3 commits (`9df61d1` 2072 lines, `8a70aba` 2080, `cd8ab28` 2108), one item each, local git, index.html never shrank >10%, messages match the diffs, no reviewer-owned file touched.

## Previous items
| Item | Status | Evidence |
| --- | --- | --- |
| 1. Training-mode freeze in `applyHit` (BLOCKER) | VERIFIED (`9df61d1`) | Training fthrow / slide / ledge attack: no throw, `lastMove.type` = `fthrow` / `slide` / `ledgeattack`; training fuzz 5 modes x 5000 f + render + R: 0 throws, 0 NaN, 3 stocks each. Promoted to `check()` (section 30b). |
| 2. Training reset, pause-menu buttons, shield CPU | VERIFIED (`8a70aba`) | jab, hitstun ends +5 f, jab -> combo 1; R in a grab -> no hold/grabbed, players 288 apart; R mid-roll dx 0.0; `p-cpumode`/`p-reset` hidden in versus, shown in training; `p-reset` -> 0%/0%, P1 at spawn, `playing`; Restart keeps `training`; Shield CPU 0 frames shielding during an action. Extra play-test: R during a fsmash charge, up-B helpless and tumble leaves no `pending`/`helpless`/action. Leftover: from the air, R leaves `onGround = false` for a frame and an A press on that frame is dropped (Backlog 1). |
| 3. Hurtbox capsules + KeyH overlay (part A) | VERIFIED (`cd8ab28`) | `footWorld` = `feetWorld[0]`; standing capsule y1 612 = feet, length 91.5, r 14; crouch lowers top 521 -> 553; `circleHitsCapsule` miss/hit edges correct; KeyH false -> true -> false; overlay render while rolling + attacking doesn't throw. Promoted to `check()` (section 29a). |

## Changes for the next implementation pass (do in order)
Each item has a reviewer-made patch in `tools/patches/`, generated against `cd8ab28` + the earlier items and verified on a scratch copy (all three applied: 257/257, TODO 29/30, check.sh OK, 2152 lines). Apply with `git apply --check tools/patches/<file> && git apply tools/patches/<file>`, run `bash tools/check.sh`, commit. If `--check` fails, make the same edits by hand.

### 1. CPU never attacks a player who doesn't approach it
- Why: play-test, P1 idle for 1800 frames (30 s): at Easy, Normal and Hard the CPU walks to 117-122 units, then hops in place and starts **0** attacks. In the CPU block (`const ad = Math.abs(dist);`), distances 55-130 only do `p2.vx *= 0.65`, but CPU attacks need `ad < 80`, so an idle or defensive player is never attacked.
- Change: `tools/patches/item1-cpu-engage.patch` (one line): `} else if (ad > 130) {` -> `} else if (ad > 70) {` so the CPU walks in to attack range.
- Done when (section 26b TODO "Item 1"): vs an idle P1 for 1800 frames, the CPU starts 10+ attacks and deals damage or takes a stock at every level (scratch copy: 31/39/38 attacks, 199/238/224 damage). All 257 checks still pass (KO %, Hard-vs-Easy tech rate, fuzz).

### 2. Hitbox rewrite part B: joint hitboxes drive `hitTest`
- Why: `hitTest` is still per-move distance/angle rules (`if (dist > 70 * R) return false;` ...). Part A's capsules are drawn but unused. Part B has been in the backlog for 6 passes.
- Change: `tools/patches/item2-hitboxes.patch`:
  - after the `attacks` table: `const HITBOXES = { jab: [{ joint: 'hand', dx: 12, dy: 0, r: 12 }, { joint: 'body', dx: 34, dy: 22, r: 12 }], ... }` for all 17 attacks, copied onto `attacks[t].hitboxes` (joint = `hand` / `foot` / `body`, dx along facing, dy down);
  - `activeHitboxes(p)` -> world circles, empty unless `attackFrame` is in (startup, startup + active] of `atkData(p)`;
  - `hitTest(a, b, type)` body becomes: keep the `fsmash && isLowProfile(b)` line, then `return activeHitboxes(a).some(h => circleHitsCapsule(h.x, h.y, h.r, hurtCapsule(b)));`;
  - `drawHurtboxes()` also fills each active hitbox red (`#ff3333`, alpha 0.5).
- Done when (sections 29 + 29c TODO "Part B" / "Hitboxes"): every attack has `hitboxes`; none active during startup; each attack hits a capsule through its first circle; jab misses 25 past its reach; jab with `hitboxes = []` misses point-blank; ftilt circle within 30 of `handWorld` on every active frame; facing left mirrors it; overlay render during dsmash doesn't throw. Kept checks: reach (scratch: jab 68, ftilt 82, fsmash 82, dsmash 72, nspecial 76, utilt 64, dtilt 60), KO 90/75/145 %, haymaker whiffs over crouch/slide, jab reset (the low jab circle), jab never KOs.

### 3. Local 2-player versus (keyboard + second gamepad)
- Why: Backlog item since the start; P2 is always the CPU. `sampleP1Input` keeps its edge state in globals (`prevKx`, `kbDash`, `prevJump`, `prevCstickDir`, ...), so it can't serve two players.
- Change: `tools/patches/item3-two-player.patch`:
  - globals -> `inState[slot]` (`mkInState()`); `KEYMAP_1P` (today's keys) and `KEYMAPS_2P` (P1: WASD, J, K/X, L/ShiftLeft, Z; P2: arrows, Numpad1/Comma = A, Numpad2/Period = B, Numpad3/Slash/ShiftRight = shield, Numpad0/Semicolon = grab); `isTwoP()` = `gameMode === 'versus' && settings.players === 2`;
  - `sampleP1Input(p, slot = 0)`: touch and the virtual stick only for slot 0; pads: 1P = first connected pad, 2P = connected pad number `slot`;
  - `update()`: `if (isTwoP()) { sampleP1Input(players[1], 1); controlPlayer(players[1], players[1].input); }`; the CPU block (`p2.input = {stickX: 0, ...}` through `// end training/cpu mode guard`) wrapped in `if (!isTwoP()) { ... }`; `cpuTech` and the CPU ledge options also check `!isTwoP()`;
  - `settings.players: 1`, title row `m-players` ("1 vs CPU" / "2 Players"), game over "P1 WINS!" / "P2 WINS!"; the new keys added to `GAME_KEYS`.
- Done when (section 33 TODO "2P"): `players` defaults to 1 and `m-players` toggles 1 -> 2 -> 1 with a new label; in 2P arrows move only P2 and KeyD only P1; Comma = P2 jab, KeyJ = P1 jab only; with the CPU switched on, an idle P2 moves < 2, attacks 0 and shields 0 frames over 600; in 1P arrows still move P1 and Comma does nothing; training ignores `players = 2`; pad 2 stick/button 0 drive only P2, pad 1 only P1; P1 out of stocks -> "P2 WINS!"; 3000-frame 2P keyboard fuzz + render: no throw, no NaN.

## Backlog (not this pass, in priority order)
1. Training reset from the air: `trainingReset()` leaves `onGround = false` for one frame, so an A press right after R is dropped (TODO "Backlog: R while airborne"). Fix: after `resetPositions();` in `trainingReset` add `players.forEach(p => { p.onGround = true; p.wasGround = true; p.landT = 0; p.lcancelT = 0; p.techT = 0; });` (verified on a scratch copy).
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
