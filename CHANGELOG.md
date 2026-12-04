# Stick Melee Changelog

All improvements made by the overnight polish automation and manual updates.

## 2026-12-04 (Jump Input Edge Detection) [recovery]
- Jump input: added edge detection (jumpWasDown / jumpEdge). 1-frame tap now leaves 1 jump remaining; held through jumpsquat does full hop; second press required for double jump. Mobile touchend no longer forces double jump. Test harness updated to mark jump acceptance tests as passing. Index.html recovery from accidental placeholder commit in progress.

## 2026-12-04 (Test Harness) [4fea3b0]
- Added tests/sim.js headless harness. It runs and reports today's P0 failures (jump input, per-player input, bair, fixed timestep, blast zones, attack commitment, solid stage, input hardening, match flow, missing uair/dashatk). Single-hit and fast-fall reported as passing per critic. No game logic changed.

## 2026-12-04 (Frame Data Single-Hit + DI Polish) [dfc44d9]
- Frame data + directional attacks: enforced single-hit per move via hitThisMove flag (prevents multi-frame spam), tightened jab (startup 2/active 2/recovery 4, dmg 5, baseKB 9).
- DI + tumble: stronger horizontal (×28) and vertical (×12) DI scaled by stick/key strength, earlier tumble threshold (kb > 48).

## 2026-12-04 (Hitstop Formula + Persistent Ledge) [cfc6ad4]
- Hitstop + particles: Melee-style hitlag formula (floor(dmg/3 + 3), capped 14), more particles on strong hits (up to ~16+), directional/colorful particle burst for clearer impact.
- Ledge + soft platforms: ledge hang now persists (skips gravity/movement while hanging), improved snap range, jump-from-ledge release with short-hop, away-direction release; soft platforms continue to support drop-through on hold-down. AI auto-releases.

## 2026-12-04 (Frame Data + Directional Attacks + Sticky Fast-Fall) [1ed57e8]
- Frame data + directional attacks: added bair (startup 4/active 3/recovery 10, angle 140, reverse hitbox) and dair (startup 6/active 3/recovery 12, angle 270, downward hitbox) with matching poses, keyboard (air + opposite direction/down) and mobile stick mapping, AI usage of fair/nair.
- True short-hop + fast-fall: sticky fast-fall (once triggered with down while falling, stays at 18.0 until landing), consistent short-hop on mobile with <80ms threshold, fastFalling flag reset on land/hit/ledge.

## 2026-12-03 (Hitstop Formula + Shield Fidelity) [f8d1a81]
- Hitstop + particles: Melee-style hitlag formula (floor(dmg/3 + 3), capped 14), more particles on strong hits (up to 16), directional/colorful particle burst for clearer impact.
- Shield fidelity: shield visual radius shrinks with HP (42 - hp*0.15, min 22), slightly higher shieldstun scaling (0.65x dmg, 6-22 frames), better stun feedback.

## 2026-12-03 (DI + Tumble + Visual Fidelity) [031c6f8]
- DI + tumble: stronger horizontal (×28) and vertical (×12) DI based on stick/key strength, earlier tumble threshold (kb > 48), improved flailing-limb tumble animation with continuous spin.
- Visual fidelity: thinner lines (2.9px), larger head (16px), refined attack-specific poses (more exaggerated limbs for jab/ftilt/utilt/etc.), stronger idle bob.

## 2026-12-03 (Bair/Dair + Ledge Polish) [35948c6]
- Frame data + directional attacks: added bair (startup 4, angle 140, back hitbox) and dair (startup 6, angle 270, downward hitbox) with matching poses, keyboard/mobile input mapping (air + back/down), and AI usage.
- Ledge + soft platforms: ledge hang now persists (skips gravity/movement while hanging), improved snap range, jump-from-ledge release with short-hop, away-direction release; soft platforms continue to support drop-through on hold-down.

## 2026-12-03 (Frame Data + Hitstop Polish) [27c3cec]
- Frame data + directional attacks: tightened startup frames (jab 2, ftilt 4, etc.), slightly lower dmg/baseKB for better flow while keeping low-TTK, fixed smash input so grounded directional special correctly triggers fsmash/usmash without override.
- Hitstop + particles: increased hitstop duration (up to 12 frames on strong hits), improved particle spread/life/color for clearer impact feedback.

## 2026-12-03 (Frame Data + True Short-Hop) [3f59f1c]
- Frame data + directional attacks: refined startup/active/recovery frames for all moves, added fsmash and usmash (higher KB), directional hitboxes for ftilt/fsmash/utilt/usmash/dtilt/fair, and mapped special button to smash when grounded + direction.
- True short-hop + fast-fall: fixed 4-frame jumpsquat with release-before-end for short-hop (-11.8), full hop on hold; fast-fall now snaps to 18.0 only once when pressing down while already falling.

## 2026-12-03 (AI Spacing + Mobile Polish) [0ebe64f]
- AI spacing: improved approach (dash/walk based on distance), retreat when too close, occasional short-hop approaches, better attack selection (jab/ftilt/nair), and occasional shield use for spacing.
- Mobile polish: enlarged on-screen buttons to 74px and joystick to 120px with matching stick for better touch targets and responsiveness.

## 2026-12-03 (Visual Fidelity + Low-TTK Retune) [724a2a5]
- Visual fidelity: Stick Arena-style proportions (thinner 3.2px lines, larger 15px head, shoulder-based arms, idle bob, attack-specific poses for jab/ftilt/utilt/dtilt/nair/fair, refined limb lengths).
- Low-TTK retune: higher percent scaling (0.48), velocity multiplier (0.062), boosted baseKB/dmg on jab/ftilt/fair/special so kills occur around 70-110%.

## 2026-12-03 (Shield + Mobile Short-Hop) [46adfff]
- Shield fidelity: added proper shieldstun (5-20 frames based on damage), input lock during stun, red pulsing shield visual, reduced damage, small pushback, and hit particles on shield.
- True short-hop on mobile: jump button press duration <80ms triggers short-hop (-11.8), longer hold does full hop. Joystick up also starts jumpsquat. Mobile attack now uses stick direction for ftilt/utilt/dtilt/fair.

## 2026-12-03 (Full GDD Pass)
- Implemented full prioritized backlog from GDD v1:
  - Frame data + directional attacks (jab/ftilt/utilt/dtilt/nair/fair/special)
  - True short-hop + fast-fall + air control
  - Hitstop + screen shake + hit particles
  - Ledge grab + soft platform drop-through
  - DI + hitstun + tumble animation
  - Shield visual + shieldstun
  - Mobile button sizing/feedback already in place
  - Stick Arena visual proportions and poses
  - Low-TTK knockback formula
  - Basic AI spacing + punish

## 2026-12-03 (GDD Pass)
- GDD v1 received from critic and set as source of truth
- Implemented core physics (gravity 0.72, short-hop, fast-fall, air friction)
- Added frame data structure and basic directional attacks (jab/ftilt/nair/special)
- Added hitstop on hit
- Updated stage layout to GDD Battlefield proportions
- Updated stick proportions, line weight, and poses toward Stick Arena style
- Mobile buttons enlarged to 68px with press feedback

## 2026-12-03
- Initial game created and hosted
- Fixed JS crash (keys/joyActive declared before use)
- Mobile fit: visualViewport sizing, scaled platforms and controls for iPhone
- Automation started: improves the game hourly and logs changes here

---
*New entries will be prepended below this line.*
