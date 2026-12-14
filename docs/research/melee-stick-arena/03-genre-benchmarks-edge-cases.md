# 03 - Genre Benchmarks & Competitive Edge Cases

## Executive Summary

Indie platform fighters and stick-figure brawlers successfully bridge minimalist visuals with deep combat by prioritizing **readability through silhouette and motion** over strict fidelity, and by **softening execution barriers** while retaining core Melee-like movement expression. Strict Melee replication often clashes with stick-figure clarity (tiny hurtboxes, high APM requirements, pre-buffer timing) and casual accessibility. Recommended compromises preserve competitive depth while ensuring stick silhouettes remain readable at 60fps.

## Benchmark Audits

### Rivals of Aether (Dan Fornace / Aether Studios)
- **Art-to-combat bridge**: Pixel art with strong silhouettes, color-coded limbs (hands/feet contrast), squash/stretch on jumpsquat. Dan Fornace Medium article emphasizes silhouette power and variable frame timing for clarity.
- **Mechanics vs Melee**:
  - Universal **5-frame jumpsquat** (vs Melee's character-specific 3-6f).
  - Parry replaces shield: **2f startup, active frames 3-10 (8f), recovery to frame 30**. Stun 40f+ on success. Projectiles reflectable.
  - Wavedash: Jump + airdodge into ground; slide **6-12 frames** character-specific; initial velocity often ~25.0; friction values 0.04-0.15. Easier input than Melee (can buffer during jumpsquat or simultaneous press).
  - No traditional shield/grab in original; RoA2 adds them.
- **Lesson**: Lower jumpsquat + lenient wavedash input increases accessibility without killing movement expression. Silhouette + color breaks solve readability for fast aerials.

### Slap City (Ludosity)
- **Mechanics**:
  - **Dash cancel** replaces L-cancel: Press defend/clutch up to 20f before landing aerial → reduces floorbrake (ground friction) from **100 to 20** during landing animation. Preserves momentum instead of cutting lag.
  - **Clutch button**: Reverses horizontal momentum on select specials/air-strongs; forces dash; suppresses fastfall; extends moonwalk; walljump from ledge.
  - Wavedash/waveland landing lag ~10f; floorbrake reduced to 30 during slide.
- **Lesson**: Mobility-preserving cancel is more interesting and less mandatory-feeling than pure lag reduction. Clutch adds expressive options with clear visual feedback (option symbol).

### Stick Fight: The Game (Landfall)
- **Visuals**: Minimalist stick figures, ragdoll physics, blood/impact.
- **Mechanics**: Punch rate ~**3.0/sec** (0.33s interval); each punch/kick ~**22.5 HP**. Block (right-click) forms annulus that shrinks over ~1.5s. Weapons as physics objects; punch-boost for movement.
- **Lesson**: Ragdoll + physics chaos prioritizes comedy/readability over competitive precision. Instant death hazards force spatial awareness. Stick simplicity makes every hit visually clear.

### Nidhogg / Nidhogg 2 (Messhof)
- **Original**: Monochromatic stick figures, 3 sword heights (high/mid/low), divekick, roll, walljump. Pure 2D side-scroll. Extremely readable silhouettes.
- **Nidhogg 2**: Switched to skeletal/bone animation + detailed "maximalist" cartoon (Toby Dixon) because new animation pipeline made stick figures waste potential. Faces, outfits, environments.
- **Lesson**: Original minimalism excelled at readability for high-speed fencing. Sequel proved skeletal tools enable more expression but risk losing the stark identity. For stick platform fighter, stay closer to original silhouette rules.

### One Finger Death Punch / OFDP2 (Silver Dollar Games)
- **Controls**: Literally **2 buttons** (left/right attack). Bullet time on weapon grab or critical moments. 1000+ animations.
- **Visuals**: Stick figures against detailed backgrounds. Extreme contrast for readability.
- **Lesson**: Extreme input simplicity + visual telegraphing (range indicators, slow-mo) allows deep cinematic combat with sticks. Anti-mash design via timing windows.

## Clashes with Strict Melee Mechanics

| Clash | Melee Characteristic | Stick-Figure Problem | Recommended Compromise |
|-------|----------------------|----------------------|------------------------|
| Hurtbox size | Precise, often tight to model | Tiny sticks make hits feel inconsistent or invisible | Enlarge effective hurtboxes 1.2-1.5× visual limb thickness; color-break limbs (hands/feet different shade); clear hit-spark + freeze frame |
| Execution barrier | No input buffer, 1-frame links, high APM | Punishing for casuals and mobile/touch | 3-5 frame input buffer; lenient wavedash (simultaneous jump+dodge); optional simple mode that auto-L-cancels or buffers short-hop |
| Z-axis / depth | 3D models with planar fighting | Stick top-down DNA doesn't map | Pure 2D side-view only. No depth offset. Use smear frames (2-3f) and exaggerated anticipation poses for telegraph |
| Shield / grab | Core rock-paper-scissors | Hard to animate clearly on sticks | Keep simplified shield (visual bubble that shrinks with HP); or RoA-style parry with clear flash. Grab as short-range with strong visual windup |
| L-cancel | Mandatory for competitive aerials | Feels like tax on every landing | Adopt Slap City dash-cancel (momentum preserve) or auto-cancel windows on late aerial frames. Visual confirmation (dust/sound) |
| Hitlag / hitstop | Formula floor(dmg/3+3) capped 14 | Can make sticks look frozen/stiff | Keep Melee formula but add directional particle burst and limb flail animation during freeze |

## Proposed Modern Compromises for Stick Melee

1. **Movement**: Keep wavedash, dash-dance, DI/SDI. Make wavedash input RoA-style (jump + dodge simultaneous or during 5f jumpsquat). Short-hop threshold <80ms on touch.
2. **Readability rules**:
   - Line weight: 2-4px consistent vector.
   - Limb exaggeration: 1.3-1.5× on attacks.
   - Smear frames on fast moves (dash, aerials).
   - Anticipation: 2-3f clear pose before active frames.
   - Impact: Blood decal + screen shake proportional to KB.
3. **Accessibility layers**:
   - Default: Full Melee-like with 4-frame buffer.
   - Simple mode: Auto L-cancel / dash-cancel, larger hitboxes, slower initial dash.
4. **Competitive integrity**: Frame data targets remain Melee-inspired (jab 2/2/5, etc.). Low-TTK (kills 70-110%). Training mode with input display.

## Specific References

- Dan Fornace: "Fighting Game Design... The Power of Silhouettes" (Medium, 2019)
- Rivals of Aether frame data: Dragdown Wiki, Rivals Academy sheets
- Slap City Mechanics: slapcity.wiki.gg (dash cancel floorbrake 100→20)
- Nidhogg 2 art change: PlayStation Blog / PC Gamer interviews with Mark Essen
- Stick Fight advanced guide: gameplay.tips (punch rate, physics)
- One Finger Death Punch design: two-button philosophy, bullet time

---
*Source: Track 3 research (Benjamin). Ready for batch.*
