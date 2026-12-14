# 06 - Deeper Attributes, Traction, Gravity & Stick Arena Weapon Data

Additional precise numerical tables and source citations beyond the expanded references.

## Melee Gravity (units/frame², SmashWiki / Smashpedia)

| Rank | Character | Gravity |
|------|-----------|---------|
| 1 | Fox | 0.23 |
| 2 | Falco | 0.17 |
| 3-5 | Captain Falcon / Bowser / Ganondorf | 0.13 |
| 6 | Sheik | 0.12 |
| 7 | Roy | 0.114 |
| 8-11 | Link / Y.Link / Pikachu / Pichu | 0.11 |
| 12-13 | Donkey Kong / Ice Climbers | 0.1 |
| 14-16 | Mario / Dr. Mario / G&W | 0.095 |
| 17 | Yoshi | 0.093 |
| 18 | Ness | 0.09 |
| 19 | Marth | 0.085 |
| 20 | Mewtwo | 0.082 |
| 21-22 | Kirby / Peach | 0.08 |
| 23 | Zelda | 0.073 |
| 24 | Luigi | 0.069 |
| 25 | Samus | 0.066 |
| 26 | Jigglypuff | 0.064 |

Higher gravity = reaches max fall speed faster. Melee raised gravity vs 64, reducing floatiness.

## Melee Fall Speed (units/frame, SmashWiki / SuperCombo)

| Character | Regular | Fastfall | Notes |
|-----------|---------|----------|-------|
| Falco | 3.1 | 3.5 | Highest both |
| Captain Falcon | 2.9 | 3.5 | |
| Fox | 2.8 | 3.4 | |
| Link | 2.13 | 3.0 | |
| Marth | ~2.2 | — | Mid |
| Jigglypuff | 1.3 | 1.6 | Lowest |

Fastfall typically ~1.1–1.4× regular. High fall speed reduces vertical knockback endurance time.

## Melee Traction (ground friction, SmashWiki / Smashpedia)

| Rank | Character | Value |
|------|-----------|-------|
| 1-4 | Peach / Link / Zelda / Pichu | 0.1 |
| 5-6 | Pikachu / Jigglypuff | 0.09 |
| 7-13 | Fox / Falco / Falcon / DK / Sheik / Kirby / Y.Link | 0.08 |
| 14 | Ganondorf | 0.07 |
| 15-23 | Mario / Dr. Mario / Bowser / Yoshi / Samus / Ness / Marth / Roy / G&W | 0.06 |
| 24 | Mewtwo | 0.04 |
| 25 | Ice Climbers | 0.035 |
| 26 | Luigi | 0.025 |

Traction inversely affects wavedash length. Luigi longest slides; Peach/Zelda shortest. Doubled in some states when velocity > walk speed.

## DI / SDI / ASDI (Melee)

- Trajectory DI: max ±18° perpendicular to launch angle, applied on last hitlag frame. Stick magnitude × sin(angle relative to KB) scales effect. Cardinals preferred for consistency.
- SDI: ~6 units per pulse during hitlag (except last frame). Multiple possible by returning to neutral or rolling across cardinals.
- ASDI: ~3 units on last hitlag frame (or hold). Stronger for crouch cancel / ASDI-down.
- Shield SDI: ~0.66× regular SDI distance, horizontal only on ground.

Sources: SmashWiki SDI page, Kadano hitlag/DI video, Smashboards DI math threads.

## Libmelee Velocity Note

Melee tracks five separate velocity components (self-induced ground/air X/Y + attack-induced X/Y). Critical for accurate tech/Amsah tech and residual momentum. Do not collapse to single XY pair.

## Stick Arena Weapon Hitboxes (Kincaid1 chart, Fandom)

Unofficial frame analysis. Units in tiles (50 px).

| Weapon | Range | Length Hb | Width Hb | Interval (s) | Run Speed | Notes |
|--------|-------|-----------|----------|--------------|-----------|-------|
| Fist | 0.75 | 0.75 | 1.25 | 0.57 | 3.3 | Close, wide relative |
| Katana | 1.75 | 2.50 | 4.00 | 0.37 | 3.4 | Fast, wide swing |
| Bat | 1.50 | 2.75 | 3.00 | 0.65 | 3.1 | Balanced melee |
| Laser Sword | 2.50 | 2.50 | 4.00 | 0.50 | 3.4 | Similar to katana |
| Glock | 10.75 | 9.75 | 0.50 | 0.60 | 2.6 | Long narrow |
| Shotgun | 6.75 | 5.50 | 4.25 | 1.33 | 2.3 | Wide mid-range |
| Hammer | 2.00 | 1.75 | 0.75 | 2.20 | 2.3 | One-shot |

Implication for Stick Melee: Melee weapons need exaggerated limb reach + wide hitboxes relative to thin visual lines. Blood/impact on connect is expected cultural feedback.

## RoA Parry / Movement (confirmed)

- Original RoA: Universal 5f jumpsquat. Parry: 2f startup, active frames 3–10, endlag to frame 30. Stun = 40f added to attack end. Projectiles reflect.
- RoA2: 4f jumpsquat. Empty land 4f. Parry active projectiles on frame 3, other hits on frame 6. Waveland endlag ~8f.

Sources: Rivals Wiki, Dragdown Wiki, Rivals Academy.

## Pivot / Stick Nodes Anticipation & Smear Practice

- Anticipation: 2–6 frames of opposite motion or “look” before the action (head turn, crouch, arm wind-up) so thin limbs telegraph intent.
- Smear: 1–2 frames of stretched limb or multiple overlapping poses on the fastest attack frames. Community fights treat this as mandatory for readability.
- Impact: Short-lived blood spurts + white/red flash + slight camera or limb shake. Consistent black line weight throughout.

## Recommendation Additions

- Base Stick fighter on Marth-like mid gravity (0.085) + mid fall (~2.2) + medium traction (0.06) for balanced wavedash.
- Expose per-fighter gravity/fall/traction.
- Enforce 1-frame smear + 3f anticipation minimum on all attacks > certain speed.
- Hurtboxes 1.3–1.5× visual line thickness.

---
*Compiled 2026-12-14. Sources: SmashWiki Gravity/Traction/Falling speed, Smashpedia, SuperCombo, Kincaid1 Stick Arena chart, Rivals Wiki/Dragdown, Pivot community tutorials.*
