# Stick Melee Review
Reviewed commit: 9f6074b   Review time: 2026-12-04T20:50-06:00
Health: OK (`tools/check.sh` OK, 2298 lines; harness fuzz 5000 frames clean)
Tests: 365/365 (node tests/sim.js); TODO 5/15 for the new items.
DEV_RULES violations since last review: none. `06dc296` (2289 lines) and `2b3e990` (2298), one item each, local git (implementer@stick-melee.local), only index.html + CHANGELOG.md, messages match the diffs; index.html at `2b3e990` is byte-identical to 891b0f8 + the two reviewer patches. `9f6074b` (owner, [MANUAL]) edited DEV_RULES.md and removed tools/patches/: owner change, not an implementer violation; its CHANGELOG entry went in below the file header instead of at line 1.

## Previous items
| Item | Status | Evidence |
| --- | --- | --- |
| 1. Music AudioContext inside a user gesture | VERIFIED (`06dc296`) | FIGHT! tap: 2 contexts started in the gesture, 2 total after 10 s, 123 notes; Enter: 2 of 2; Music Off -> Low creates it in the tap (1 -> 2); canvas touchstart 2 of 2. Promoted (50). |
| 2. Stage body: walls and underside | VERIFIED (`2b3e990`) | Both stages depth 130; side launch stops 10 outside the edge on both sides; rising from below stops 130 under the top; lip riser lands on both stages; Hard CPU recovery 104/108 (was 80); render fillRect 440,630,720,112. All KO tuning checks pass. Promoted (51). |

## Changes for the next implementation pass (do in order)
Process (owner, 2026-12-04, `9f6074b`): no reviewer patches. You write all four items yourself from these specs; the TODO lines in `node tests/sim.js` (sections 52-55) are the contract. At 9f6074b: 365/365 checks, TODO 5/15 (the 5 passing lines are guards that already hold). Read DEV_RULES.md "How a pass works" first and do all four items in this pass.

### 1. Wall tech
- Why: Melee wall tech; the stage has walls since `2b3e990` but tumbling into one only stops you. Builds on the wall branch added in `2b3e990` (search `p.x = px <= L ? L : R;`).
- Change:
  - `ACTIONS` table (search `techroll:    { dur: 30`): add `walltech: { dur: 18, inv: [0, 14] },`.
  - `stepAction(p)` switch: `case 'walltech': p.vx = 0; p.vy = 0; p.kbVx = 0; p.kbVy = 0; break;` (holds the player on the wall).
  - Pose: in the action pose switch (search `case 'tech': return Object.assign`) make it `case 'tech': case 'walltech':`.
  - In the wall branch (`p.x = px <= L ? L : R;`), after zeroing the velocity into the wall, add:
    ```js
    if (p.hitstun > 0 && p.techT > 0 && !p.action) {
      p.hitstun = 0; p.tumble = false; p.techT = 0; p.vx = 0; p.vy = 0; p.kbVx = 0; p.kbVy = 0;
      startAction(p, 'walltech'); SFX.tech();
    }
    ```
    `p.techT` is already set by a shield press (`TECH_WINDOW = 20`, search `if (inp.shieldPressed) { p.techT`) and counts down each frame.
- Done when: section 52, 3 TODO lines "Item 1" (walltech on both walls, both stages, intangible on frame 1, hitstun 0, ends; none without a press or with a press 30 frames early; `ACTIONS.walltech` exactly `{ dur: 18, inv: [0, 14] }`).

### 2. Wall jump
- Why: Melee wall jump. Builds on the stage body from `2b3e990`.
- Change (field names are what the tests rely on: `wallT`, `wallDir`, `wallJumped`):
  - Wall contact: in `if (plat.main) {` after the wall/underside `if / else if`: `if (!p.onGround && feet > plat.y + plat.h + 14 && p.y - 30 < bot && (Math.abs(p.x - L) <= 4 || Math.abs(p.x - R) <= 4)) { p.wallT = 8; p.wallDir = Math.abs(p.x - L) <= 4 ? -1 : 1; }` (`wallDir` = the direction away from the stage).
  - Countdown: next to `if (p.techT > 0) p.techT--;` add `if (p.wallT > 0) p.wallT--;`.
  - Jump: in the jump code, insert a new branch **before** the double-jump branch (`} else if (inp.jumpPressed && !p.onGround && p.jumps > 0`):
    ```js
    } else if (inp.jumpPressed && !p.onGround && p.wallT > 0 && !p.wallJumped && !p.helpless && p.hitstun <= 0 && !attacking && !p.pending) {
      SFX.jump(); p.vy = p.s.dj; p.vx = p.wallDir * 7; p.kbVx = 0; p.facing = p.wallDir;
      p.wallJumped = true; p.wallT = 0; p.fastFalling = false;
    ```
    It does not touch `p.jumps`.
  - Reset `p.wallJumped = false` where landing sets `p.jumps = 2` (the `p.onGround = true; p.jumps = 2;` block in `update()`) and where a ledge grab sets `p.jumps = 1` (search `p.kbVy = 0; p.jumps = 1;`).
- Pitfall: input is processed before collision, so the 8-frame `wallT` grace is what makes the press register. Don't set `wallT` only on the frame of impact.
- Done when: section 53, 4 TODO lines "Item 2" (rise 40+ and 25+ away for all 3 fighters on both walls and stages with jumps 0 kept; nothing 40 from the wall; once per airtime, reset on landing; not while helpless; double jump kept).

### 3. Title music, KO sting, ducking
- Why: Title is silent; a KO has no music cue.
- Change:
  - `SONGS` (search `const SONGS`): add `title: { bpm: 96, bass: [16 MIDI notes], lead: [16 MIDI notes] }` (your own tune, 0 = rest, 4+ distinct pitches; the reviewer's test tune used bass 40/47/45/43/41/48 and lead 64/67/71/69/65).
  - `openMenu()`: call `MUSIC.start('title')` there. `update()`: before `if (matchState !== "playing") return;` add `if (matchState === "menu") MUSIC.tick();` (pause and game-over stay silent; `startMatch` already calls `MUSIC.start(currentStage)`).
  - `MUSIC`: add `duckT = 0` to the `let ac = null, ...` line. In `ensure()` multiply the gain: `out.gain.value = MUSIC_VOLS[settings.music] * 0.25 * (duckT > 0 ? 0.4 : 1);`. At the top of `tick()` (before `if (!song) return;`): `if (duckT > 0) duckT--;`. New method:
    ```js
    sting() {
      const a = ensure(); if (!a) return; duckT = 60;
      [84, 79, 72, 67].forEach((n, i) => note(n, a.currentTime + 0.02 + i * 0.07, 0.1, 'square', 0.6));
    },
    ```
  - `koEffects(p)`: call `MUSIC.sting();` (next to `SFX.ko();`).
- Done when: section 54, 6 TODO lines "Item 3" (title 40+ notes in 10 s, bpm 96; FIGHT! switches to the stage tune; Off is silent on the title and on KO; sting 1047/784/523/392 Hz within 0.45 s; gain 0.4x for frames 2-50 after a KO, normal by frame 100). The pause-silence `check()` in section 49 must still pass.

### 4. CPU uses wall tech and wall jump
- Why: after items 1-2 only humans can wall-tech / wall-jump; measured at 9f6074b: Hard CPU 0/40 wall techs, 0/12 wall jumps (it always up-Bs).
- Change:
  - Wall tech: in item 1's condition use `(p.techT > 0 || cpuWallTech)` where `const cpuWallTech = p.id === 1 && cpuEnabled && !isTwoP() && Math.random() < cpuLv().tech;` (same expression as the ground tech, search `const cpuTech =`). Roll it only when a hitstun player actually hits the wall (inside the wall branch), so it is one roll per contact.
  - Wall jump: in the CPU recovery block (search `// Recovery: drift toward the stage`), inside `if (!p2.helpless && p2.attackFrame === 0) {`, add a branch **between** the double-jump branch and the up-B branch: `else if (p2.jumps === 0 && p2.wallT > 0 && !p2.wallJumped && p2.y > stage.y + 20 && !p2.giveUp) { p2.input.jumpPressed = true; }`. The player jump code from item 2 then performs it (CPU input is read next frame; `wallT`'s 8-frame grace covers that). Up-B stays the fallback once `wallJumped` is true.
- Pitfall: the CPU drifts toward the stage every recovery frame, so after the kick it comes back to the wall: `wallJumped` must stop a second wall jump, and the up-B branch must still fire on the way down.
- Done when: section 55, 2 TODO lines "Item 4" (Hard 28+/40 wall techs, Easy <= 14/40; Hard wall-jumps in 10+/12 wall spots 100 below the lip and recovers in 10+/12). Section 51's Hard CPU recovery grid (`check`, 100+/108) must still pass.

## Backlog (not this pass, in priority order)
1. Full per-button remapping ("press a button" capture) if the presets aren't enough.
2. Wall bounce: a tumbling player who doesn't tech rebounds off the wall at half speed (Melee) instead of stopping dead.
3. Split `index.html` into modules **only** together with a harness update by the reviewer in the same cycle.

## Rules for the implementer
- Read DEV_RULES.md first. Targeted edits only, never rewrite whole files. Run `bash tools/check.sh` before every commit; if it fails, commit nothing.
- One commit per item, only when complete; the message must describe the actual diff.
- Don't edit tests/, tools/, REVIEW.md, GDD.md or DEV_RULES.md. Prepend to CHANGELOG.md, never rewrite it.
- CHANGELOG bullets must quote the values in the diff and the TODO lines.
- Do all four items in one pass (see DEV_RULES "How a pass works"); continue into [READY] backlog items if time is left.
