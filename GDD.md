# Stick Melee: Game Design Document (v3)

Source of truth for both automation agents. The **reviewer** (hourly at :30) writes `REVIEW.md`; the **implementer** (hourly at :00) implements what `REVIEW.md` assigns. This file describes what the game *is* and the targets it must hit; `REVIEW.md` says what to do *next*. `ROADMAP.md` (reviewer-owned, owner-approved 2026-12-04) is the long-term to-do list toward 1.0 and beyond; its "Owner decisions" section is binding on both agents.

Last updated: 2026-12-05, build `d69fa39` (2581 lines; M1 batch at review d69fa39: initial dash / dash-dance / run / run turnaround, dash attack out of a dash or run, Melee pummel 3% / 24 frames, ledge-grab counter, invincible players can't be grabbed; M1 batch at review 717728e: swept landing, sudden death, set knockback, powershield, grounded meteor bounce; M1 batch at review 7d80480: stale entry at connect, ceiling bounce, IASA field, edge cancel, 999% cap; event bus: `update()` = `simStep()` + `presentEvents()`, the sim calls `emit()` for SFX / music / particles / blood, `PRESENT.on` (`4000953`); full Melee KO scale: `KB_SPEED` 0.03 x `MELEE_SCALE`, `KB_DECAY` 0.051 x `MELEE_SCALE`, Melee blast zones per stage via `blastZone()`, air friction only without sideways input or in hitstun, Melee reference move values (`6b591ff`); `START_STOCKS` 4 (`f72f48d`); wall jump per fighter `FIGHTERS[key].wallJump` (`b436774`); angle 361 on jab / ftilt / nair (`bbe9ae8`); earlier: smash charge up to 60 frames (`51fb0a2`), shield pushback by damage (`565d6c3`), per-circle hit data (`376a149`), collision-checked SDI / ASDI (`f18fa77`), Melee dodge frame data, 37-frame ledge intangibility, STICK threshold table), tests 521/521 (+ TODO tests for assigned items, see `tests/sim.js` `todo()`).

## Pillars
1. **Melee feel.** Controls, physics and techniques follow Super Smash Bros. Melee unless this doc says otherwise.
2. **Melee-accurate by default** (owner, 2026-12-05; replaces "Low time-to-kill"). Where we differ from Melee without an owner decision, Melee wins. KO percents are on the full Melee scale since `6b591ff` (ROADMAP M0-HIT-09); the tuning targets below are the Melee-scale values.
3. **Readable stick figures.** Every state has a distinct pose. A moves and B moves look different at a glance.
4. **Plays on a phone.** Every feature must work with the on-screen stick + A/B/S, at 844x390.

## Architecture (single file: `index.html`)
- Fixed 60 Hz sim (`update()` = `simStep()` + `presentEvents()`, `4000953`), rendering separate (`render()`), world 1600x900 scaled to the screen by `getCamera()`. The sim never calls `SFX` / `MUSIC` / `spawnParticles` / `spawnBlood` directly: it calls `emit(type, ...args)` into `simEvents`, and `presentEvents()` plays them after the step unless `PRESENT.on` is false (same sim state either way, section 90). `effects`, `shake`, `screenFlash` and the particle / blood stepping still live in `simStep` (presentation-only state, M1-EDGE-11 / M4-DET).
- Per-player input sampled once per frame (`sampleP1Input` -> `p.input`). The CPU writes `p2.input`. The sim never reads `keys` directly.
- Attacks: `attacks` table (startup/active/recovery, dmg, bkb, kbg, angle). `atkData(p)` applies heavy / charge / fighter power.
- Non-attack states run as timed **actions** (`ACTIONS`, `startAction`, `stepAction`) with optional intangibility windows.
- Knockback: Melee formula `meleeKB()`, separate decaying launch vector (`kbVx/kbVy`).
- Fighters: per-player stats `p.s` from `FIGHTERS`.
- Tests: `node tests/sim.js` loads the real script headless and measures behavior. Section 75 dumps the executed frame data of every reachable move x 3 fighters (`frameDataOf`) and compares it with the golden file `tests/framedata.json` (111 entries); section 76 samples the 11 drawn joints of 58 states and lists every pair with the same pose (pillar 3, allow-list `POSE_SAME_OK`). `check()` tests must pass; `todo()` tests are the "Done when" criteria of currently assigned items and don't fail the run until the reviewer promotes them. **Only the reviewer edits `tests/`.**

### Sim / presentation coupling (ROADMAP M0-SIM-01, audited at `0d66a98`)
Everything `update()` touches (directly or through `controlPlayer`, `applyHit`, `stepAction`, `onLand`, `shieldBreak`, `ledgeOptions`, `koEffects`) that is not pure game state. **Sim** = changes what later frames compute, so determinism / rollback (M4-DET) must snapshot or replace it. **Presentation** = only drawn or heard, so it must move out of the sim (event bus, M1-ENG-03) or be skipped during rollback re-simulation.

| Where (search string) | What | Class | Note for M4-DET-02 / M1-ENG-03 |
|---|---|---|---|
| `if (p.hitstop > 0) { p.hitstop--; return; }` then `updateArms(p)`; `updateLegs(p)` (3 call sites in `update`) | arm / leg easing, `p.animT++`, `p.hand` (set in `updateTrail`) | **Sim** | Hitboxes (`activeHitboxes` -> `handWorld`/`footWorld`) and the hurtbox (`hurtCapsule` -> `bodyPose`, `feetWorld`, `p.leg.drop`) are computed from the eased pose, so the animation state is game state. `p.arm`, `p.leg`, `p.animT`, `p.landT`, `p.groundFrames`, `p.wasGround` must be in a snapshot. `p.animT % 40` also times the training CPU's jab. |
| `updateTrail(p)` (end of `updateLegs`) | `p.trail`, `p.trailKind`, `p.trailHeavy` | Presentation | Only `p.hand = handWorld(p)` in it is sim-relevant; split it off when the trail moves to the renderer. |
| `Math.random()` in the CPU block (`// CPU writes its own input`), `cpuWallTech`, `onLand` (`cpuTech`, tech-roll direction), `ledgeOptions` (CPU option), `p.cpuLedgeWait` | CPU decisions | **Sim** | 15 calls. Need a seeded per-match RNG in the sim state (M4-DET-01). |
| `Math.random()` in `spawnParticles`, `spawnBlood`, `updateBlood` (decal size), `drawStick` (charge shake), `drawHudPanel`, `render` (screen shake) | particle / blood / shake jitter | Presentation | Today they draw from the **same** global `Math.random` as the CPU, so a cosmetic change (more particles, blood off) changes CPU decisions. They must use a separate unseeded RNG. |
| `koEffects(p)` sets `slowmo = 40` | KO slow motion | **Sim** | Fixed (`5684ad4`, M0-SIM-02 DONE): `loop()` runs one `update()` per 16.7 ms; `update()` freezes the game on alternate frames while `slowmo > 0` (input is still sampled every frame). `slowmo` is part of the snapshot. `loop()` runs at most `MAX_STEPS_PER_FRAME` (4) updates per rAF and drops the backlog (`a54d7b7`). |
| `countdown` (`if (countdown > 0) { countdown--; ...return; }`) | 3-2-1 start | **Sim** | Gates the whole sim; part of the snapshot. Its `SFX.count` is presentation. |
| `matchState = "gameOver"; showOver();` (KO branch) | game end + DOM overlay | Sim + UI | `matchState` is sim; `showOver()` (DOM) must become an event. |
| `training.combo`, `training.lastMove` (`applyHit`), `training.lc` (`onLand`), `p.lcancels` | training / stats counters | Presentation (stats) | Not read by the sim. |
| `SFX.*` (13 sites: `applyHit`, `controlPlayer` jumps/twinkle, `stepAction` grab/throw/pummel, `onLand`, wall tech, `shieldBreak`, `koEffects`, countdown) | sound | Presentation | Must not replay during rollback re-simulation. |
| `MUSIC.tick()` (top of `update`, menu and playing), `MUSIC.sting()` (`koEffects`) | music scheduling | Presentation | `tick` reads the AudioContext clock; keep it out of the fixed-step sim. |
| `spawnParticles`, `spawnBlood`, `effects.push` (B-move rings/streaks/shocks, tech ring, shield-break ring, KO blast), `particles` / `effects` filtering at the end of `update`, `updateBlood()` | particles, blood, decals, effects | Presentation | Stepped inside `update()`; move to the render step. |
| `shake`, `screenFlash`, `p.hudShake`, `p.flash` (L-cancel), `p.twinkle` (charge) | screen / HUD feedback timers | Presentation | Decremented in `update()`. None is read by game logic. |
| `goFlash` (in `loop`), `goShown` | FIGHT! banner | Presentation | Outside `update()`. |

## Controls (Melee layout)
| | Keyboard | Phone | Gamepad (standard mapping) |
|---|---|---|---|
| Move | A/D, arrows (double-tap = dash). 2-player: P1 = WASD, P2 = arrows | Stick (>60% = dash) | Left stick (deadzone 0.15, analog) |
| Jump | W / up (tap = short hop, hold = full hop) | Flick stick up | Button 1 / 3, or left stick up past 0.6 |
| A | J | A | Button 0 |
| B | K / X | B | Button 2 |
| Shield (L) | L / Shift | S | Trigger 6 / 7 (value > 0.3) |
| Grab (Z) | Z | S + A | Button 5 |
| Smash / aerial (C-stick) | - | - | Right stick past 0.7: one attack per flick; re-arms only after the stick returns inside 0.7 |
| Pause / start | Esc / Enter | II button | Button 9 (Start): pauses/resumes, starts a match from the title or game-over screen |
| Menus | Mouse / tap | Tap | Stick or D-pad (12/13) up-down = highlight, A (0) = press, B (1) = resume from pause, in every pad layout (`c93fdb8`). The highlight shows only while a pad is connected (`f89d095`) |
| Pad layout | - | - | Title "Pad" (`settings.padLayout`): GameCube = A 0 / B 2 / jump 1, 3 / grab 5; A/B swap = A 0 / B 1 / jump 2, 3 / grab 5 (`77256fd`) |
| Training reset | R (training only) | Pause menu "Reset positions" (training only) | Pause menu "Reset positions" |
| Hurtbox overlay | H (toggles `debugHitboxes`) | - | - |
| P2 buttons (2-player versus) | A = Numpad1 / Comma, B = Numpad2 / Period, shield = Numpad3 / Slash / ShiftRight, grab = Numpad0 / Semicolon | - | Second connected pad (first pad = P1) |

Gamepad input ORs with keyboard and touch. The touch UI is hidden while a pad is connected and comes back as soon as it is unplugged (touch devices only).

Tap = light, hold 8 frames = heavy. Ground heavies charge (max 60 frames `CHARGE_MAX`, linear up to 1.367x damage, twinkle and auto-fire at full, `CHARGE_HOLD` 0; owner decision 18, `51fb0a2`). Air heavies fire at the threshold.

## Systems (implemented)
- Fighting-move animation (owner, 2026-12-04): both fists stay in guard when idle, walking and crouching. Light A neutral = straight lead-hand jab. Heavy A forward (fsmash) = a wide overhand haymaker aimed at head height (fist ~40 above the hip). Hold down = deep crouch (head drops ~29). Down + A on the ground = leg sweep (dtilt: the near foot sweeps 13 -> 36 along the floor). Down while running at full speed (|vx| >= 0.7 x dash) = feet-first slide (26 frames, ~110 units).
- Height rule: the haymaker passes over a crouching or sliding target (`isLowProfile`). Jab and leg sweep still hit them.
- Movement: dash, walk, air drift with no air turnaround, fast-fall (Melee rule, `06b0f48`: a fresh press of down while `vy >= 0` and not tumbling; holding down from the rise does nothing), jumpsquat per fighter (`FIGHTERS[key].jumpsquat` Stick 4 / Zip 3 / Brick 6, takeoff on update jumpsquat + 1, `3101808`; hop decided at takeoff, no late-release window; the read is one frame late, fix assigned as M0-MOV-01b), short/full hop, midair jumps per fighter (`FIGHTERS[key].airJumps`, 1 for all three, `f30bffa`), tap-jump cancels (A/B in jumpsquat; A/B within 3 frames of an air jump refunds it).
- Ground normals read as real fighting moves: guard stance, straight jab (A tap), stepping cross with extra reach (side + A), uppercut (up + A), leg sweep (down + A), overhand haymaker at head height (A hold; crouching or sliding ducks it), and a slide that knocks the opponent up (down while dashing).
- Attacks: jab, 3 tilts, dash attack, 3 smashes, 5 aerials (each with a heavy), 4 specials (up-B recovery leaves you helpless).
- Defense: shield HP (60, drain 0.28/frame, break = 180-frame dizzy), roll (31 frames, Brick 34, 74 units), spot dodge (Zip 22 / Stick 27 / Brick 32), air dodge (49 frames, intangible 4-29; wavedash length by `slideFriction`: Zip 0.96 > Stick 0.92 > Brick 0.86), shield drop. Shield pushback (`565d6c3`, Melee formula x5.26): defender `min(10.5, 0.284 x dmg + 1.26)`, a grounded attacker `0.368 x dmg + 0.105` per hit (5% / 12% / 20%: defender 12 / 21 / 32 units, attacker 9 / 21 / 34).
- Grabs: Z / shield + A (standing grab, active 7-8 of 30, reach 54), dash grab (Z while |vx| >= 0.7 x dash: `ACTIONS.dashgrab`, active 11-12 of 40, reach 64, slides with vx x0.85 per frame; `55da166`), pummel, 4 throws, mash-out. Throws are data: `THROWS[kind]` with a `release` frame (8 for all four), overridable per fighter by `FIGHTERS[key].throws[kind]` through `throwData(p, kind)` (`8682b23`; no fighter overrides one yet).
- Landing lag + L-cancel (7-frame window, halves lag), techs (20-frame window), tech roll, knockdown, getup, jab reset.
- Hit physics: Melee KB, DI (victim-only, up to 18 degrees, `applyDI` rotates the current knockback vector on the last hitlag frame, `97daeb3` / `862be91`; no DI when the hit keeps a grounded victim grounded (`diPending = !(onGround && kbVy >= 0)`), so crouch-cancelled weak hits and grounded 0-deg hits stay down), Sakurai angle 361 (`fd0148e`), SDI 31.56 units per flick (6 Melee units) and ASDI 15.78 (3), with floorhug (`f9d65d6`); both move in <= 4-unit steps and stop at the main stage body (`hitlagNudge`, `f18fa77`), crouch cancel (2/3 KB), hitstop, tumble.
- Ledge: intangible 37 frames (`LEDGE_INV`) on every grab, regrab locked 29 frames (`LEDGE_REGRAB_LOCK`) after a drop, one player per ledge, get up / roll / attack / jump / drop.
- Fighters: Stick (balanced), Brick (heavy), Zip (light).
- Input: keyboard, touch, and gamepad (GameCube layout, C-stick smashes/aerials, Start polled every rAF so it works on menus).
- CPU: Easy / Normal / Hard; recovers, techs, grabs, throws, dodges; walks in to attack range (< 70) against a player who doesn't approach (`ad08ea1`).
- C-stick out of shield (`e42015e`): shield + C-stick side = roll that way, down = spot dodge, up = nothing.
- Training mode (`a251060`): title-screen "Training" -> `startMatch({ mode: 'training' })`. No stock loss, no game over. Pause-menu CPU mode cycles `stand / shield / jump / attack / cpu`. Panel (top-left): combo count (true combos only: a hit counts only if the victim was still in hitstun), last move frame data (`training.lastMove`; non-attack hits report their action name, e.g. `fthrow`, `slide`, `ledgeattack`, with 0 frame data), L-cancel ok/total. R or pause-menu Reset puts both players at spawn, 0%, no action/grab. Pause-menu Restart stays in training.
- Hurtboxes (`cd8ab28`): `hurtCapsule(p)` = capsule from the feet midpoint to the head centre, r 14, follows crouch/slide drop and body tilt; `circleHitsCapsule`. KeyH toggles `debugHitboxes` (yellow capsule, blue while intangible, active hitboxes red).
- Hitboxes (`ac1f6c5`): `HITBOXES` table, circles anchored to `hand` / `foot` / `body` per attack (`attacks[t].hitboxes`), live only on active frames (`activeHitboxes`). `hitCircle` returns the lowest-index active circle that overlaps the victim's capsule (plus the haymaker low-profile rule), `hitTest` = `hitCircle >= 0`; a circle's own `dmg` / `bkb` / `kbg` / `angle` override the move's through `atkData(p, hb)` (`376a149`; no current circle has its own values). Players can overlap, so forward moves, jab, utilt and dsmash also hit a target 0-24 units in front (inner body circles, `eb57b71`, `9afb0cf`); nair front reach 56.
- Local 2-player versus (`1909408`): title toggle `m-players` ("1 vs CPU" / "2 Players"), `isTwoP()`; per-slot input state `inState[slot]`; the CPU never drives P2 in 2P; game over "P1 WINS!" / "P2 WINS!". Training ignores it. P2 can tech-roll (`a1aa565`); Start on any connected pad pauses.
- Stages (`0bb904e`): `battlefield` (main 720 + 3 soft platforms) and `fd` (one main platform 900 wide, no platforms), title button `m-stage`, `settings.stage`, `currentStage` read by `getPlatforms()`. Melee blast zones per stage (`STAGES[key].blast` in Melee units, `blastZone()` scales them by `MELEE_SCALE` from the stage centre / top, `6b591ff`), same fixed camera.
- Ledge rules (`526436b`, `3edb8fd`): auto-drop after 300 frames hanging (no regrab for 30), getup/roll/attack take 20 more frames at 100%+ (same intangibility frames); the ledge-attack kick and trail are drawn on the hit frames at any %.
- Unique moves (`cfbf5e4`): `FIGHTERS[key].moves` overrides `attacks[type]` fields in `atkData`. Brick: slow heavy side-B shoulder charge (17 dmg, frame 11), heavy ground pound down-B (15), slow 21-damage fsmash (frame 11). Zip: fast weak neutral-B (frame 6), up-B rising 1.7x Stick's, fast usmash (frame 5). Stick uses the base table.
- Unique-move look (`e8bccb3`): move overrides may carry `lean` (body tilt), `arms` (ATTACK_ARMS-style pose), `spin` (body turns) and `shockR`. Brick side-B leans 30 with fists tucked, Brick down-B shockwave r 115 (Stick 70), Zip up-B spins twice. Hand hitboxes follow the drawn arm, so a look change moves the hitbox: Brick side-B reach 56 (Stick 68), Zip up-B 74 (Stick 46), accepted and locked. Brick fsmash two-handed hammer, Zip neutral-B two-palm push (lean 14), Zip usmash arms up + arched back (lean -35), reach unchanged 82/78/44 (`541174e`).
- Gamepad menus (`c93fdb8`): stick / D-pad up-down moves a highlight (`sel`) over title, pause and game-over buttons, A presses, B resumes from pause; the A/B press that closes a menu is ignored in game until released. Buttons with class `hidden` are `display:none` in CSS too (`.overlay button.hidden`, `fab7e3a`). No highlight while no pad is connected (`f89d095`).
- Pad layouts (`77256fd`): `PAD_LAYOUTS` gc / modern, `settings.padLayout`, title button `m-pad`; menus keep A 0 / B 1.
- Music (`891b0f8`): `MUSIC` loop per stage (`SONGS.battlefield` 132 bpm, `SONGS.fd` 104 bpm) on its own AudioContext + gain; `settings.music` 0 Off / 1 Low (default) / 2 High, title button `m-music` on the Sound row; `MUSIC.tick()` from `update()`, so it plays only while a match is playing. Assigned (REVIEW item 1 at 891b0f8): `MUSIC.unlock()` in every tap / key / canvas-touch handler, so the music context starts inside a user gesture (WebKit).
- Stage body (`2b3e990`): the main platform of both stages has `depth: STAGE_DEPTH` (130). Its sides are walls (body half-width `BODY_HALF_W` 10: a player below the landing band stops 10 outside the edge), its bottom is a ceiling (a player rising from below stops with its top at the body bottom), drawn as a dark block. Next: wall tech / wall jump (Backlog).
- Wall tech (`6e6a1f3`): shield within 20 frames (`techT`) before a hitstun player hits a stage wall -> `walltech` action (18 f, intangible 0-14), hitstun/tumble end, held at the wall. CPU techs walls at `cpuLv().tech` (`e80a01b`; Hard 34/40, Easy 7/40).
- Wall jump (`e0854d9`; per fighter since `b436774`: `FIGHTERS[key].wallJump`, Stick and Zip true, Brick false, gating `controlPlayer`, the wall-tech jump and the CPU; the CPU's `!p2.tumble` condition was removed in `6b591ff`, owner decision 22, so the paragraph's last two sentences are history): airborne within 4 of a wall in the wall band (`wallT` 8-frame grace, `wallDir` = away from the stage) -> jump kicks off: vy `s.dj`, vx 7 away, `facing` away, once per airtime (`wallJumped`, reset on landing / ledge grab), doesn't use the double jump; not while helpless, in hitstun or attacking. The kick lives once in `wallJump(p)` (`c1e2162`), called by `controlPlayer`, the wall-tech jump and the CPU recovery. CPU wall jump kicks off the wall since `0bf06a3` (12/12 spots). The CPU branch keeps `&& !p2.tumble`, so a launched CPU (tumble lasts until landing) never wall jumps, while a player can once hitstun ends. Measured at 06b0f48 in a scratch copy: without that condition the CPU kicks 12/12 from tumble, but Zip's fsmash KO rises 85 -> 130% (the KO-order target fails), so it stays until the KO tuning is revisited (Backlog).
- Title music + KO sting (`dfe769b`): `SONGS.title` 96 bpm from `openMenu()` and on page load (`c59eb9e`); a KO plays `MUSIC.sting()` MIDI 84/79/72/67 and ducks the music gain to 0.4x for 60 frames.
- Wall bounce (`5a361d8`): a tumbling player who doesn't tech rebounds off a wall with `kbVx = -kbVx * WALL_BOUNCE` (0.5); non-tumble hitstun stops at the wall.
- Wall-tech jump (`b164e49`): jump during `walltech` ends it and kicks off the wall (rise 147, 121 away, double jump kept).
- Hitlag (`c3c204f`): `hitlagFrames(d, electric, cc)` for both players and shielded hits, cap 20, electric / crouch cancel on the victim only (nested floors: fix assigned, REVIEW item 2 at 7db01c3). Shieldstun (`b64d95c`): `floor((d + 4.45) / 2.235)` after the shield hitlag.
- A hit clears the victim's `attackType` / `heavy` / `chargeMult` (`ca00040`).
- Fall poses (`8dcf8db`, M0-ART-01): `ARM_POSES` / `AIR_LEGS` `helpless` (arms up, legs dangling) and `fastfall` (knees tucked), checked before the generic airborne pose; section 76 finds no two states with the same pose.
- Melee M1 batch verified at review eb6e746: meteor cancel (`fdad7b5`: airborne victims of a 260-280 degree hit get `meteorT` 7, counted after hitlag; a jump with a jump left or an up-B on the 8th post-hitlag frame or later ends hitstun; spikes and grounded victims never cancel; no 40-frame early-press lockout yet), shield drop lag (`f30ddbf`: `ACTIONS.shieldrelease` 15 frames after a real shield release, jump-cancellable; a Z on the release frame is a shield grab), teeter (`7e2318b`: a ground walk with |stickX or move| < 0.8 and no dash stops 2 units from the edge of the platform stood on, `p.teeter`, `ARM_POSES.teeter`; the keyboard walk is full tilt and walks off), stale-move negation (`eb6e746`: `p.staleQueue` 9 entries, damage x(1 - sum of 0.09..0.01 per matching slot), KB from the unstaled damage, no freshness bonus, shield hits not queued, cleared on stock loss and restart; the queue entry is made on the update a move use first connects, fixed by `650ee38`), stage-side push-out for hitstun bodies (`e5c59b4`, M0-HIT-09e).
- Melee M1 batch verified at review 7d80480: stale entry at first connect (`650ee38`, M1-ATK-11b: `p.staleHit` per move use, `p.staleMult` read from the queue before the push, later hit groups of the same use reuse it; throws push every throw), ceiling bounce (`bfad055`, M1-HIT-02: tumbling hitstun bodies hitting the stage underside with kbVy < -1 rebound at `-kbVy x WALL_BOUNCE` 0.5; non-tumble still stops), IASA (`d4c1fae`, M1-ATK-05: optional `iasa` per move via `atkData(p)`; jump / A / B / shield pressed at or after it ends the move that frame; no current move has a value yet, they come with the M2 kits), edge cancel (`3b995f4`, M1-TECH-03: leaving the ground during a `landing` action clears it), percent cap 999 (`7d80480`, M1-EDGE-14: `applyHit` and the pummel cap after adding).
- Melee M1 batch verified at review 717728e: swept landing (`fe48bf1`, M1-EDGE-15: `p.prevY`; a body whose feet were above a top last frame and are below it now lands on it, any fall speed, both stages), sudden death (`9a358b2`, M1-EDGE-01: `respawn(p)`, `suddenDeath()`; a double last-stock KO = 1 stock each at 300%, `suddenDeathOn`; a second double KO goes to P1, Melee port order; banner timer still counted in `render()`, fix assigned), set knockback (`2425be7`, M1-HIT-11: `setKB(s, bkb, kbg, weight)`, percent term `1 + 10 s / 20`, via `opts.setKB` / hitbox `setKB`), powershield (`721d12b`, M1-DEF-03: `POWERSHIELD_FRAMES` 4, `p.shieldAge` counted once per frame after both inputs, a hit on shield frames 1-4 takes no shield damage, `powershieldT` 12; no reflection yet, M2), grounded meteor bounce (`717728e`, M1-DEF-07: a grounded victim of a downward hit with KB > 80 is launched up at 0.8x, DI applies; KB <= 80 stays pinned; airborne victims don't bounce on landing).
- Melee M1 batch verified at review 85452f3: sudden-death banner counted in `simStep` (R717, `b3757df`), clean rematch (`2380b66`, M1-EDGE-10: `PLAYER_INIT` snapshot of both player literals, `restartMatch` deletes every player field and restores it in place, `shake = 0`), ground grab release (`b997444`, M1-GRAB-01: `ACTIONS.release` 29 frames for both, pushed apart `RELEASE_PUSH` 6, victim faces the grabber; no air release yet), same-frame grabs to the lower port (`3789185`, M1-GRAB-03: grab startup is grabbable, no grab clank), waveland and aerial platform landing (`3e05f0a`, M1-MOV-08 / M1-TECH-04: held down passes a soft platform except during an attack or an air dodge with |stickX| >= `WAVELAND_SIDE` 0.3; `dropT` always passes), respawn invincibility (`d1f95ee`, M1-HIT-06: `p.invincible` = `RESPAWN_INVINCIBLE` 120 on respawn, a hit connects with attacker hitlag and a spark but no damage / knockback / hitstun; rolls, dodges, techs and the ledge stay `intangible`; grabs still take invincible players and the training reset keeps it: R854 assigned).
- Melee M1 batch verified at review d69fa39: invincible players can't be grabbed and the training reset clears `invincible` (R854, `f5386b7`), pummel (`d3f3767`, M1-GRAB-04: flat `PUMMEL_DMG` 3% per pummel, `ACTIONS.pummel` 24 frames, hitlag `hitlagFrames(3)`; pummels still enter the stale queue), dash attack out of a dash or run (`6e37b33`, M1-ATK-03 part: `DASH_ATK_SPEED` 6.5, `p.pending.dash` records the speed at the press), ledge-grab counter (`53f3b79`, M1-TECH-05: `p.ledgeGrabs`, once per grab), initial dash and run (`d69fa39`, M1-MOV-01: `FIGHTERS[key].initialDash` Stick 10 / Zip 11 / Brick 13 frames, `p.dashT` / `p.running`; a reversal inside the initial dash is a new dash (dash-dance), a reversal while running is `ACTIONS.runturn` (`RUNTURN_FRAMES` 20, slides with ground friction, jump-cancellable, facing flips at the end); the CPU never runs (its input has no `dash`). Follow-ups assigned as RD69: the run state survives airtime / actions / hits, the turnaround continues in the air, and the turnaround ends in a fresh initial dash instead of a run).
- Presentation: articulated arms + knees, per-state poses, white trails (A) vs pink energy (B), charge orb + twinkle, Smash HUD, KO blast + flash + slow motion, synthesized SFX, blood that splats onto platforms (cleared on reset, toggleable), title / pause / game-over menus.

## Tuning targets (tests enforce these; don't change them without updating the test in the same review)
| Target | Value |
|---|---|
| KO % measurement | victim = Hard CPU that recovers after the hit (section 19 `koPercent`); an idle victim sliding off the stage does not count |
| KO scale (owner 2026-12-05) | full Melee scale since `6b591ff` (`KB_SPEED` > 0.12 switches the tests to `MELEE_KO`); physics fidelity: KO threshold from FD centre at 45 deg 140-205 KB (now 153; old scale 223); blast lines exact to 6 units on all 4 sides, both stages |
| Fsmash from center KO (Stick vs Stick, battlefield and fd) | 95-115% (now 100 / 110) |
| Full-charge fsmash KO | 55-75%, below uncharged (now 65%) |
| Usmash vertical KO | 125-155% (now 140%) |
| Fsmash KO by victim weight (pure launch, victim doesn't recover) | Zip < Stick < Brick (now 55/65/70) |
| KO by attacker (vs recovering Hard CPU Stick) | Brick fsmash 50-70% (now 60), Zip usmash 85-110% (now 100) |
| Jab | never KOs |
| Haymaker vs crouch / slide | misses both; hits standing; fist 30-60 above the hip on active frames |
| Crouch head drop | >= 22 units; crouched head top below the haymaker fist |
| Slide | 60+ units, low the whole time, ends with the player actionable |
| Attack reach (max pinned hit distance, `REACH = 1.2`) | jab >= 64, ftilt/fsmash >= 80, dsmash >= 70, nspecial >= 72, utilt >= 50, dtilt >= 38 (now 68/80/80/72/76/64/60) |
| Unique-move reach (pinned, 2-unit steps) | Brick side-B 50-62 (now 56), Zip up-B 66-80 (now 74), Stick side-B 68; a look-only change keeps reach within 4 |
| Point-blank (target 0-24 units in front, players overlap) | every forward move, jab, utilt and dsmash hit; nair front reach >= 56 (now 56) |
| Knockback order | Brick < Stick < Zip |
| Hard CPU tech rate | at least 40 points above Easy |
| Fuzz: 5000 random frames vs CPU with rendering | no crash, no NaN |
| Training fuzz: 5 CPU modes x 5000 random frames + render + R | no crash, no NaN, no stock lost |
| Gamepad fuzz: 3000 random pad frames vs CPU with rendering | no crash, no NaN |
| 2P fuzz: 3000 random frames on both keyboards + render | no crash, no NaN |
| CPU vs an idle player, 1800 frames | 10+ attacks and damage dealt at every level |
| Phone layout (`node tools/browser-check.js`, Chromium) | FIGHT! and Training on screen at 844x390 and 667x375; every title button inside the width; no `.hidden` element visible in a versus pause; no `.sel` highlight with no pad; 0 page errors |
| Walls | wall tech 18 f intangible 0-14 on both walls/stages; wall jump rise 40+ and 25+ away for all fighters; Hard CPU wall tech 28+/40, Easy <= 14/40 |
| Stage body | wall stop at edge -/+ 10 when launched in 70 below the top; underside stops a riser at depth 130; rising past the lip from x edge-12 lands on top; Hard CPU recovers from 100+ of 108 spots below the lip (891b0f8: 80) |
| Music | 10 s battlefield at Low: 60+ notes, 5+ pitches, scheduled <= 0.25 s ahead; 0 notes while paused / at Off; title plays `SONGS.title` (also on page load); High gain > Low; both AudioContexts started inside the FIGHT! tap / Enter key; KO sting 1047/784/523/392 Hz within 0.45 s, gain 0.4x for frames 2-50 after a KO |

## Deviations from Melee (ROADMAP M0-DOC-01)
Every place the game differs from Melee (NTSC 1.02) on purpose or not yet fixed. M0 audit items either fix a row or mark it approved with a reason. "Approved" = owner-approved; "pending" = not yet decided, the M0 item named fixes it or records a decision. The low time-to-kill pillar may justify **knockback numbers only**, not mechanics.

Scale: our world uses **5.26 units per Melee unit** (Battlefield main 720 / 136.8; Final Destination 900 / 171.2 gives the same). Use it to convert every Melee distance and speed (M0-HIT-03).

| Mechanic | Melee | Ours (at `0d66a98`) | Reason | Approved | Item |
|---|---|---|---|---|---|
| Attack input | tilt vs smash by stick speed, C-stick | tap = light, hold 8 frames = heavy (`HEAVY_HOLD`); C-stick smashes on pads | phone playability (pillar 4); stick-speed smashes are added on top by M1-INP-03 | yes | M1-INP-03 |
| Knockback (KO targets) | Melee per-move bkb/kbg | Melee reference values (Mario-based table approved by the owner: fsmash 18/25/95, usmash 15/32/97, ftilt 9/6/100, utilt 8/26/122, nair 12/20/100, fair 12/10/100, bair 11/10/100, uair 11/0/100; Brick fsmash 21/30/100, Zip usmash 20/30/112/80) (`6b591ff`) | other moves keep our values until the M2 kit sheets | fixed | M0-HIT-09 DONE |
| Launch speed | KB x 0.03 Melee u/frame = KB x 0.158 ours | KB x 0.03 x `MELEE_SCALE` (`6b591ff`) | - | fixed | M0-HIT-09 DONE |
| Launch decay | 0.051 Melee u/frame = 0.268 ours, linear | 0.051 x `MELEE_SCALE`, linear along the vector (`6b591ff`) | - | fixed | M0-HIT-09 DONE |
| Air friction | only without sideways input or in hitstun | same (`6b591ff`): holding forward reaches `airMax` exactly | - | fixed | M0-HIT-09 DONE |
| Blast zones | per stage (libmelee `BLASTZONES`): Battlefield -224 / 224 / 200 / -108.8, FD -246 / 246 / 188 / -140 Melee units | same, x `MELEE_SCALE` from the stage centre / top (`STAGES[key].blast`, `blastZone()`, `6b591ff`) | - | fixed | M0-HIT-09 DONE |
| Stocks | 4 | 4 (`START_STOCKS`, `f72f48d`) | - | fixed | owner decision 20 DONE |
| Hitlag | floor(floor(floor(d/3 + 3) x e) x c) both players, e 1.5 electric and c 0.666667 crouch cancel (victim only), cap 20; shielded hits the same | matches (`c3c204f` base, `1da3099` nested floors; 0/160 mismatches) | - | fixed | M0-HIT-02 DONE | - | M0-HIT-02 fix assigned |
| DI | stick read on the last hitlag frame; up to 18 deg at a perpendicular stick; none against KB that keeps a grounded victim grounded (SmashWiki "Directional influence") | read on the last hitlag frame (`97daeb3`), rotates the current vector, none on hits that keep a grounded victim grounded (`862be91`); 18 deg x clamp(cross(launch, stick)) (linear in sin) | scaling: no Melee formula confirmed, linear kept | fixed (scaling pending) | M0-HIT-05 DONE |
| Sakurai angle (361) | grounded: kb <= 32 -> 0 deg, kb >= 32.1 -> 44 deg; airborne 45 deg (SmashWiki "Sakurai angle") | matches (`fd0148e`); jab, ftilt and nair use it (`bbe9ae8`, owner decision 19) | - | fixed | M0-HIT-07 DONE |
| SDI / ASDI | SDI 6 Melee units per new stick direction; ASDI 3 units after hitlag, C-stick overrides; ASDI down keeps a grounded non-tumble victim grounded; both are collision-checked (SmashWiki "Smash directional influence", "Crouch cancel") | SDI 31.56 (6 x `MELEE_SCALE` 5.26), ASDI 15.78, C-stick `cstickHeld` overrides, floorhug (`f9d65d6`); collision-checked by `hitlagNudge` against the main stage (`f18fa77`) | input threshold 0.6 for both is ours (Melee's exact SDI/ASDI thresholds unconfirmed) | - | M0-HIT-06 DONE, M0-HIT-06b DONE |
| Shieldstun | floor((d + 4.45) / 2.235), more with a light shield | matches at a full press (`b64d95c`); light shield with M1-DEF-01 | - | fixed | M0-DEF-02a DONE |
| Shield pushback | grows with damage | defender `min(10.5, 0.284 d + 1.26)`, a grounded attacker `0.368 d + 0.105` (`565d6c3`) | - | fixed | M0-DEF-02b DONE |
| Shield regen | 0.07 / frame (verified) | 0.07 (`SHIELD_REGEN`, `0f01717`) | - | fixed | M0-DEF-01a DONE |
| Shield damage | a blocked hit removes 0.7 x damage at a full press (more with a light shield) | 0.7 x damage (`SHIELD_DMG_MULT`, `0f01717`) | - | fixed | M0-DEF-01a DONE |
| Powershield | a physical hit in the first 4 shield frames takes no shield damage; projectiles reflect | no shield damage on shield frames 1-4 (`721d12b`); no reflection, no distinct sound / ring yet | reflection needs projectiles (M2 kits); ring = M1-ART-03 | - | M1-DEF-03 DONE |
| Shield break | launched up, stunned (400 - percent) + 90 frames (mashing shortens it), then 30 HP | fixed 180-frame dizzy, then 30 HP (`SHIELD_MAX * 0.5`, matches) | none | - | M0-DEF-01b |
| Grab escape | 76 + 1.6 x percent frames, -6 per mash input | 76 + 1.6 x percent (`44116d5`, measured 76 / 156 / 236 at 0 / 50 / 100%; not read in 5% steps); -6 per human input matches; CPU -6 on 25% of frames (Melee CPUs try every 3rd frame, 15-90% success by level) | none | - | M0-GRAB-01 DONE, CPU part M1-CPU |
| Grab / dash grab | standing 7-8 of 30, dash grab 11 of 40 | matches: standing 7-8 of 30, dash grab 11-12 of 40 (`55da166`) | - | fixed | M0-GRAB-02 DONE |
| Crouch cancel | KB x 2/3; hitstun follows from the reduced KB; staying grounded needs ASDI down | KB x 2/3; staying grounded needs ASDI down held at the end of hitlag (stand-in deleted in `f9d65d6`) | none | - | M0-HIT-04 DONE, M0-HIT-06 DONE |
| Respawn | revival platform, invincible until 120 frames after leaving it | drop in at centre, invincible 120 frames (hits connect, do nothing; `d1f95ee`) | none (owner: Melee platform) | no: go Melee | M1-HIT-08 |
| Ledge invincibility | every grab: 7-frame catch + 30 = 37 frames, carries into ledge options; regrab locked 29 frames after letting go (verified, SmashWiki) | same (`859151f`); auto-drop after 300 frames locks 30 | the 300-frame auto-drop is ours (planking limit belongs to M3-RULE-05) | - | M0-LEDGE-01 DONE |
| Rolls / dodges | roll 4-19 of 31 (most of the cast), spot dodge 2-15 of 22 (light) to 3-20 of 32, air dodge 4-29 of 49 (verified, SmashWiki) | same, per fighter: Stick roll 31 / spot 27 (2-18), Zip 31 / 22 (2-15), Brick 34 / 32 (3-20) (`73166d8`) | none | - | M0-DEF-03 DONE |
| Ground movement (M0-MOV-03 audit) | walk by tilt (3 speeds), initial dash (fixed frames, reversible = dash-dance), run, run brake, run turnaround (per-character length), smash vs tilt turn (11 frames) | since `d69fa39`: initial dash (Stick 10 / Zip 11 / Brick 13 frames, Melee Mario / Fox / Bowser), dash-dance inside it, run after it, run turnaround `runturn` of `RUNTURN_FRAMES` 20 for every fighter (placeholder: Melee per-character TurnRun lengths not sourced yet). Still missing: walk speeds by tilt (keyboard walk is full speed), run brake (release = `groundFriction` 0.78 per frame), tilt turn (assigned at d69fa39), pivots; the CPU never runs | turnaround length unverified | - | M1-MOV-01 DONE, M1-MOV-02..05 |
| Jumpsquat | per fighter (3-8) | Stick 4 / Zip 3 / Brick 6, takeoff on update jumpsquat + 1 (`3101808`), hop read on the last squat frame (`5f30827`); no late-release window | none | - | M0-MOV-01 DONE |
| Smash charge | up to 60 frames, x1.3671 | 60 frames (`CHARGE_MAX`), x1.367, auto-fires at full (`51fb0a2`) | - | fixed | M0-ATK-02 DONE |
| Landing lag | per aerial and fighter | per aerial (`AIR_LANDING_LAG`), overridable per fighter by `FIGHTERS[key].moves[type].landingLag` (`ad91fee`; no fighter sets one yet); L-cancel halves it (ceil), heavy +6 | none (values still the shared table) | - | M0-ATK-01 DONE |
| Hit rule | per hitbox ID, multi-hit moves | one hit per victim per hit group: `attacks[t].rehit` (attack frames that open a new group), `p.hitLog[group + ':' + victim id]` (`19b1af8`); no current move has `rehit`; per-circle hit data is M0-ATK-04 | - | fixed (groups) | M0-ATK-03 DONE, M0-ATK-04 |
| Meteor vs spike (M0-HIT-08 audit) | 260-280 degrees = meteor (cancellable with a jump or up-B from 8 frames after hitlag); other downward angles = spike | downward moves: `dair` 270 and air `dspecial` 270 (ground `dspecial` 35, Brick's override keeps the angles) = both meteors by angle, meteor cancel since `fdad7b5` (jump / up-B from the 8th frame after hitlag, sections 64 and 91); the Melee 40-frame lockout after an early press is not in ([verify]) | fixed | - | M1-HIT-03 DONE |
| Walls | wall tech, wall jump (by fighter), bounce | wall tech, wall-tech jump, wall jump by fighter (`FIGHTERS[key].wallJump`: Stick and Zip yes, Brick no, `b436774`), the CPU may wall-jump while tumbling (`6b591ff`), bounce 0.5; a launched (hitstun) body can still pass through the stage side next to the lip (section 141) | - | fixed except M0-HIT-09e | M0-MOV-04 DONE, M0-HIT-09e assigned at 4000953 |

## CPU audit (ROADMAP M0-CPU-01, measured at `7db01c3`)
Drives M1-CPU-01 (refactor) and M1-CPU-02 (reaction model). Probe: CPU (Stick, Final Destination) idle at 62 units from P1, then P1 starts an fsmash (startup 7) versus P1 staying idle; 300 seeded trials per row; "response" = the CPU's first shield, action, attack or jump.

| Level | Responds before the fsmash lands (vs fsmash / vs idle P1) | Median first response frame (vs fsmash / vs idle) | Gets hit by the fsmash |
|---|---|---|---|
| Easy | 28% / 17% | 5 / 15 | 57% |
| Normal | 41% / 40% | 6 / 9 | 38% |
| Hard | 55% / 58% | 5 / 6 | 19% |

- **No reaction model.** Normal and Hard respond at the same rate whether or not P1 attacks (Easy's gap is within the ±7% noise of 174 trials): the CPU never reads the opponent's attack. Each frame it rolls fixed probabilities from the true current distance (`dist = p1.x - p2.x`, no delay, no misread): attack 0.055 x `aggro` per frame within 80, shield 0.012 x `shield` within 100 (dropped again with 30% per frame), grab 0 unless P1 is shielding within 55 (`grab` per frame), smash 0.006 within 75, hop-in 0.018 at 70-220. "Reaction time" is just the waiting time of those dice (Hard median 5-6 frames, faster than any human; Easy slower only because `aggro` is lower).
- **Option distribution:** ground attack ftilt 60% / jab 40%; air fair 50% / nair 50%; smash uniform fsmash/usmash/dsmash with a random charge 1-1.367x; out of shield 3%/frame, roll 50% / spot dodge 50%, roll direction 50/50 (it can roll toward P1); throw uniform over 4 after 15-39 frames of hold (no percent or position logic; never pummels); ledge option uniform over getup/roll/attack/jump after 10-39 frames; tech-roll direction uniform over left/in place/right; short hop 55% / full hop 45%; grab mash: -6 on 25% of frames (Melee CPUs try every 3rd frame, success 15-90% by level).
- **DI:** Hard only, always "toward the stage centre and up" (`stickX` toward centre, `stickY` -0.7) on every hitstun frame; no survival-vs-combo DI choice, no SDI.
- **Recovery:** drift toward the stage writes `p2.vx` directly (not through input), double jump when falling and above stage.y - 140, a wall-jump branch that at HEAD still only sets `jumpPressed` / `wallJumped` (REVIEW item 1 not done), then up-B (heavy if deep); Easy gives up with 35%.
- **Hard-coded P2 (every place the CPU is player index 1):** the CPU block in `update()` (search `const p2 = players[1];`, about 70 lines, all on `p2` / `p1`); `onLand` (`cpuTech = p.id === 1 && cpuEnabled`); `ledgeOptions` (`p.id === 1 && cpuEnabled`); the wall branch in `update()` (`cpuWallTech = p.id === 1`); `resetPositions` (`players[1].x = main.x + main.w * 0.7`); `otherPlayer(p)` (`players[1 - p.id]`, 2 players only); the training CPU modes (`training.cpuMode` acts on `p2`). The CPU writes velocity directly in recovery and approach (`p2.vx = ...`, `p2.vy = p2.s.dj`), so it bypasses `controlPlayer`: any rule added to player movement (wall jump, e80a01b) silently doesn't apply to it. M1-CPU-01 should make the CPU produce an input object for `controlPlayer` instead.
- **Randomness:** all CPU decisions use the global `Math.random` shared with cosmetic effects (see "Sim / presentation coupling").

## Colour audit (ROADMAP M0-A11Y-01, measured at `7db01c3`)
WCAG contrast against the arena background `#1a1a2e`; colour difference as CIE76 delta-E after a full-severity Machado (2009) colour-vision simulation. delta-E < ~20 is hard to tell apart at a glance on small lines.

| Colour | Contrast vs background |
|---|---|
| P1 `#33ccff` | 9.1 |
| P2 `#ff5a5a` | 5.6 |
| B-move pink `SPECIAL_COLOR` `#ff4fd8` | 6.0 |
| Blood `#8a0303` .. `#b3120f` | 1.7 .. 2.4 |
| Stage body `#26262f` | 1.1 (main top `#3a3a4a`) |

| Pair (delta-E) | Normal | Protan | Deutan | Tritan |
|---|---|---|---|---|
| P1 vs P2 | 111 | 59 | 82 | 127 |
| P2 vs blood | 26 | 27 | 25 | 27 |
| P2 vs B-move pink | 71 | 70 | 69 | **24** |
| P1 vs B-move pink | 102 | 31 | **15** | 113 |

- The two player colours stay distinct for every type tested.
- Problems for M3-A11Y-01: a deuteranope sees P1's lines and the pink B-move energy as nearly the same colour (15), and a tritanope sees P2 and the pink close (24), so "is that a B move?" relies on colour alone. Blood is the same hue as P2 (25-27 everywhere) and barely visible on the background (contrast 1.7-2.4); the stage body is almost invisible (1.1). 4 players will need 2 more colours checked the same way, plus shape markers (owner decision 14).

## Render / allocation baseline (ROADMAP M0-RENDER-01, measured at `0b4902a`)
Baseline for M1-PERF-01. Harness: 2 players (Stick vs Hard CPU Brick, Battlefield, blood on), random P1 inputs, 3,600 frames after a 600-frame warm-up; canvas calls counted through the harness's context proxy (each method or property access = 1); allocation = median heap growth per frame over 40 windows of 60 frames (Node 22, 64 MB young generation, windows with a GC skipped).

| Metric (per frame) | Value |
|---|---|
| Canvas calls, average / worst frame | 871 / 1642 |
| `beginPath` / `fill` / `stroke` | 270 / 257 / 13 |
| `arc` / `lineTo` / `fillRect` / `fillText` | 20 / 21 / 10 / 4 |
| `save` / `restore` | 4.8 / 4.8 |
| Heap allocated by `render()` | ~2.0 KB |
| Heap allocated by `update()` | < 0.1 KB (median; spikes on hits from particle / blood objects) |
| Live blood drops / decals at the end | 43 / 521 (cap `MAX_DECALS` 700) |

- The draw cost is dominated by blood: `drawBlood()` does `beginPath` + `ellipse`/`arc` + `fill` per decal and per drop. With blood off the same run averages **129** calls per frame (worst 284), so blood is ~740 of the ~870, and it grows as decals pile up toward the cap of 700 (~2,100 calls). Batching decals into one path per colour, or drawing them once into an offscreen canvas, is the first M1-PERF-01 win.
- `update()` allocates little; per-hit bursts come from `spawnParticles` / `spawnBlood` objects and the per-frame CPU `p2.input = {...}` object (a pool would remove both).

## Units (ROADMAP M1-ENG-01, units part)

| Quantity | Unit | Notes |
|---|---|---|
| Time | frames at 60 Hz | the sim runs a fixed step (`step = 1000 / 60`); every timer, window and frame-data number is in frames. Frame 1 of a move is the first update after it starts. |
| Distance | world units | the arena is `WORLD_W` x `WORLD_H`; a standing fighter is ~110 units tall (hip `p.y`, feet at `p.y + 40`). After [READY] M0-HIT-09, 1 Melee unit = `MELEE_SCALE` = 5.26 world units (the blast zones use it; stage sizes are our own, not Melee's). |
| Speed | world units per frame | `vx`, `vy` (own movement) and `kbVx`, `kbVy` (knockback, decays by `KB_DECAY` per frame). |
| Knockback | Melee knockback units | `meleeKB` / `setKB` give Melee's numbers; launch speed = KB x `KB_SPEED` (Melee: 0.03 Melee units per frame per KB unit, x `MELEE_SCALE`). |
| Damage | percent | capped at 999 (M1-EDGE-14, `7d80480`). |
| Angles | degrees | 0 = horizontal away from the attacker, 90 = straight up, 270 = straight down; 361 = Sakurai angle. Screen y grows downward, so launch `kbVy = -sin(angle) x speed`. |
| Weight | Melee weight | 100 = Mario (Stick), 125 (Brick), 80 (Zip); knockback x 200 / (weight + 100). |
| Stick | -1..1 per axis | screen convention (stickY > 0 = down); thresholds in `STICK` (`4db19d1`): activeTouch 0.12, deadzone 0.15, move 0.12, tilt 0.35, smash 0.6 (dash / tap jump / SDI), cstick 0.7, trigger 0.3, button 0.5; only `sampleP1Input` and `pollPadButtons` may read it (M0-INPUT-02b). |

## Process rules (both agents)
**The implementer must read `DEV_RULES.md` (how to edit without blanking files) and run `bash tools/check.sh` before every commit.**

1. Never delete, empty or placeholder a file. Change `index.html` only with local `git commit`, never through a GitHub file API (DEV_RULES.md rule zero). If a pass can't finish, commit nothing.
2. Before committing: run `node --check` on the extracted script and `node tests/sim.js`. Don't commit if the script doesn't parse or tests fail.
3. One commit per item. The commit message must describe the actual diff.
4. Prepend to `CHANGELOG.md` with `[REVIEW]` or `[IMPLEMENT]` and the commit sha. Never rewrite old entries.
5. Implementer: don't edit `tests/`, `tools/`, `REVIEW.md`, `GDD.md` or `DEV_RULES.md`. Reviewer: don't edit `index.html`.
6. No vague changelog words ("snappier", "polish"). Write what changed and the measured result.
7. Division of labour (since 2026-12-04): the reviewer writes specs (anchors, exact names and numbers, pitfalls) and the "Done when" tests as TODO lines; it never writes patches or game code for the implementer to apply. The implementer writes all game code, does every assigned item in one pass, then continues with [READY] backlog items.
9. Frame-data golden file (owner, 2026-12-05): when the reviewer assigns an item meant to change a move's frame data, hitboxes, damage or landing lag, it lists the affected entries in `FRAMEDATA_EXPECTED` (tests/sim.js section 75) in the same review, so the implementer's commits aren't blocked by the golden check; the next review verifies the change, regenerates `tests/framedata.json` with `UPDATE_FRAMEDATA=1 node tests/sim.js` and empties the list.
8. Roadmap (owner, 2026-12-04): `ROADMAP.md` is the source of new work. After blockers, FAILED items and pre-filed findings, each review pulls the next unblocked `TODO` items from it in milestone order (M0 → M5; within a milestone, the first item whose `deps` are all DONE; prefer critical-path items, see its Appendix D) and expands them into REVIEW.md specs. The reviewer sets an item's status to `ASSIGNED <review sha>` when assigning it and `DONE <sha>` when it is VERIFIED, and never deletes an item (unwanted ones become `DROPPED <reason>`). The REVIEW.md Backlog lists only the next few roadmap items plus [READY] ones. To save budget, the reviewer reads only the header ("Owner decisions", item schema, global done-when rules) and the items it is pulling or closing, never the whole file in one run. Values marked [verify] are checked against a Melee frame-data source before a test is written. Items that hit an owner decision listed in its "Owner decisions still needed" section become `BLOCKED owner:<question>` and go under a "Needs owner" heading in REVIEW.md. The implementer never edits `ROADMAP.md`.
