# Stick Melee Changelog

All improvements made by the overnight polish automation and manual updates.

## 2026-12-04 (Frame Data Tightening + Short-Hop Consistency) [357d88b]
- Frame data + directional attacks: tightened recovery frames and slightly lowered dmg/baseKB on jab (2/2/5, dmg 4), ftilt (4/3/8, dmg 9), utilt/dtilt/nair/fair for snappier Melee-like timing and flow; refined hit ranges (jab/dtilt 50, aerials 64, smashes 70).
- True short-hop + fast-fall: mobile jump button now relies solely on jumpHeld flag for jumpsquat short/full decision (removed conflicting touchend vy set); fast-fall threshold lowered to vy > 1.5 with joyDy > 0.3 for more responsive sticky fast-fall; added jumpsquat crouch pose for better visual feedback.

## 2026-12-04 (Frame Data Single-Hit + Fast-Fall Polish) [02b81bd]
- Frame data + directional attacks: enforced single-hit per attack (hitThisMove flag prevents multi-hits during active frames), refined jab recovery to 6 and fair active to 4 / recovery to 12 for better Melee-like timing.
- True short-hop + fast-fall: raised fast-fall activation threshold to vy > 2.0 and made application more consistent while down is held; reset hit flag on landing.

## 2026-12-03 (Frame Data + Short-Hop Polish) [a875b97]
- Frame data + directional attacks: refined startup/active/recovery closer to Melee (jab 2/2/5, nair 3/5/11, etc.), added uair (startup 4, angle 80, upward hitbox) with pose, input mapping (air + up on stick/keys), AI usage, and hit detection.
- True short-hop + fast-fall: fixed critical jumpsquat bug (undefined p → p0), raised fast-fall activation threshold to vy > 1.5 for better feel, consistent release detection.

## 2026-12-03 (Frame Data + Short-Hop Polish) [d0d250d]
- Frame data + directional attacks: refined startup/active/recovery closer to Melee feel (jab 3/2/6, ftilt 5/3/10, etc.), added dash attack (startup 5, angle 48) triggered on high ground speed, improved directional hitboxes with per-move ranges, and directional particle bursts based on hit angle.
- True short-hop + fast-fall: fast-fall now sticky (holds max(vy, 18.0) while down is held), mobile short-hop threshold restored to <80ms hold, consistent jumpsquat release detection for short-hop.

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
