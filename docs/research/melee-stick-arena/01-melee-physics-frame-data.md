# 01 - Melee Physics, Frame Data & Engine Mechanics

## Core Mechanical Pillars

### Knockback Formula (Melee onward)
The standard Melee knockback formula is:

\[
KB = \left( \left( \left( \left( \frac{p}{10} + \frac{p \times d}{20} \right) \times \frac{200}{w + 100} \times 1.4 \right) + 18 \right) \times \frac{KBG}{100} \right) + BKB \right) \times r
\]

**Variables:**
- \( p \): Victim percent *after* damage is applied (floored pre-hit % + sum of hitbox damages that frame in Melee, including staling).
- \( d \): Attack damage dealt (full unstaled for most moves in Melee; projectiles use staled).
- \( w \): Victim weight (set to 100 for weight-independent moves like many throws).
- \( KBG \): Knockback growth (scaling).
- \( BKB \): Base knockback.
- \( r \): Multipliers (crouch cancel ≈ 0.6667× in Melee, smash charge interrupt 1.2×, launch rate, etc.).

**Launch speed:** \( velocity = KB \times 0.03 \)

**Decay:** ≈ 0.051 per frame (air friction disabled during launch; gravity affects vertical).

**Hitstun:** \( hitstun = floor(KB \times 0.4) \) (last frame actionable in practice; hitlag counts as 1).

**Hitlag:** \( hitlag = floor(floor(floor(dmg \times 0.333 + 3)) \times electric) \times cc \)  
Electric = 1.5 for electric moves (attacker always 1.0). CC = 2/3 for crouch-canceling victim.

**Shieldstun:** \( floor((4.45 + dmg) / 2.235) \) (staled damage).

### Movement & Tech Windows
- **Tick rate:** 60 FPS fixed.
- **Jumpsquat (Melee):** Fox/Sheik/Samus/etc. = 3f; Falcon/Marth/Mario = 4f; DK/Falco/Peach = 5f; Ganon/Link = 6f; Bowser = 8f.
- **Short-hop:** Release jump during jumpsquat (window = jumpsquat length; tighter on 3f characters).
- **L-cancel window:** 7 frames before landing (halves landing lag, floor).
- **Wavedash:** Airdodge into ground during jumpsquat. Length inversely related to traction. Optimal angle ~17.1° from horizontal. Luigi longest, Peach/Zelda shortest.
- **Dash dance:** Cancel initial dash (character-specific length, e.g. Fox ~11-15f) by tapping opposite direction. After dash ends → run (harder to reverse).
- **DI (Trajectory):** Up to ±18° perpendicular to launch angle, applied on last hitlag frame. Stick magnitude and perpendicularity scale the effect. Cardinals and notches preferred.
- **SDI / ASDI:** Position nudge during hitlag (and auto on last frame). Multiple SDI possible on multi-hit. Does not reduce KB, only shifts position.
- **Input buffering:** Extremely limited in Melee (almost none for movement/attacks compared to later titles). Many techs require frame-perfect or near-perfect timing.

### Character Physics Constants (examples)
| Character | Weight | Gravity | Walk | Run | Jumpsquat | Traction (approx) |
|-----------|--------|---------|------|-----|-----------|-------------------|
| Fox       | 75     | 3.4?    | high | 2.2 | 3         | high              |
| Marth     | 87     | ~2.2    | med  | 1.6 | 4         | med               |
| Luigi     | 100    | low     | low  | low | 4         | very low          |
| Bowser    | 117    | 1.9     | low  | 1.5 | 8         | high              |

(Exact values vary slightly by source/version; use FightCore / SmashWiki attributes sheets for production.)

## Biggest Pitfalls for Indie Melee Clones
1. **Variable jumpsquat + tight short-hop windows** → feels clunky on keyboard/mobile; many clones make jumpsquat universal (3-4f) or add buffer.
2. **No input buffer** → wavedash, L-cancel, dash dance feel inconsistent without practice. Later games added 1-3f buffers.
3. **Traction-based wavedash length** → low-traction characters slide too far if not tuned carefully; high-traction feel sticky.
4. **Hitlag + SDI interaction** → easy to make multi-hits unescapable or too escapable.
5. **Sakurai angle (361)** and grounded vs aerial trajectory differences often misimplemented.
6. **ECB / collision** and ledge grab timing are finicky; easy to create phantom hits or stuck states.
7. **Fixed 60 FPS tick** is mandatory for authentic feel; variable delta time breaks frame data and techs.

**Recommendation for Stick Melee:** Target Fox/Marth-like mid-weight base with 4-frame jumpsquat for accessibility, preserve L-cancel and wavedash, add light input buffer (1-2f) for mobile, and expose traction/gravity per fighter.

---
*Source: Track 1 research (Lucas). Ready for batch.*
