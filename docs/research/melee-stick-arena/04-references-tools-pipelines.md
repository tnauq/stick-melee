# Track 4: Open-Source Reference Material, Tools & Asset Pipelines

**Purpose:** Curated technical references, frame-data databases, open-source repositories, GDC-style talks, and recommended 2D vector/skeletal animation pipelines for a Melee-feel + Stick Arena aesthetic platform fighter targeting 60+ FPS crisp stick-figure combat.

## 1. Frame Data Databases & Calculators

| Resource | URL | Key Value | Notes |
|----------|-----|-----------|-------|
| I KneeData Calculator | https://ikneedata.com/calculator.html | Trajectory visualization, DI/SDI, stage blast zones, stale moves, crouch cancel | Classic community tool by Schmoo/GentleFox. Essential for knockback math validation. |
| FightCore | https://www.fightcore.gg | Character attributes (weight, gravity, walk/run, jump squat, wavedash rank) | Clean modern tables. |
| SmashWiki Attributes | https://www.ssbwiki.com/Template:Attributes | Full Melee attribute definitions (gravity units/frame², fall speed, traction, jumpsquat) | Authoritative community wiki. |
| pfirsich/melee-framedata | https://github.com/pfirsich/melee-framedata | Detailed frame data website from extracted JSON | Generated from character data files. |
| pfirsich/meleeFrameDataExtractor | https://github.com/pfirsich/meleeFrameDataExtractor | JSON frame data extraction from Melee .dat files | Includes full hitbox data. |
| SuperCombo / other frame data sites | Various | Move-specific startup/active/IASA | Cross-reference with extraction tools. |

### Core Melee Physics Constants (from community sources)
- **Tick rate:** 60 FPS fixed timestep.
- **Jumpsquat:** Character-specific (Fox 3, most 4–5, Bowser 8).
- **Gravity:** Highest Fox ~0.23, lowest Jigglypuff ~0.064 (units/frame²).
- **Fall speed:** Falco/Captain Falcon highest regular ~2.9–3.1; fastfall multiplier varies.
- **L-cancel window:** 7 frames before landing; halves landing lag (floor).
- **Hitlag formula (Melee):** floor(damage/3 + 3), capped at 14.
- **Knockback scaling:** Classic Melee formula involving base KB, growth, percent, weight, staling.

## 2. Open-Source Repositories & Libraries

| Repo | URL | Description | Use Case |
|------|-----|-------------|----------|
| altf4/libmelee | https://github.com/altf4/libmelee | Python 3 API for Melee bots via Slippi/Dolphin. Frame data, GameState, 5 velocity values, normalized animation frames. | Physics reference, bot training, exact attribute lookup. |
| wong-justin/melee-bot | https://github.com/wong-justin/melee-bot | Higher-level bot framework on libmelee | Easier bot prototyping. |
| TheBuzzSaw/Zero2D | https://github.com/TheBuzzSaw/Zero2D | Open-source 2D fighter engine | Architectural reference for fighter systems. |
| OpenBone | https://openbone.io / GitHub UXCentury | Open-source 2D skeletal animation (MIT). Import Spine/DragonBones, runtimes for Web/Unity/Godot. | Free Spine alternative. |
| Bone-2D | https://github.com/iamgatz/Bone-2D | Browser-based open-source Spine alternative. Exports Spine 4.3, imports DragonBones. | Web-first pipeline. |
| Rigby2D | https://rigby2d.com | Open-source 2D skeletal editor with free runtimes (Godot, Unity, web, etc.). Spine-compatible. | Long-term free alternative. |

## 3. Animation Pipeline Recommendations

**Primary Recommendation for Stick Figures (crisp, scalable, 60+ FPS):**

1. **Procedural + Lightweight Skeletal (Recommended for this project)**
   - Stick figures excel with simple IK or direct limb drawing rather than heavy mesh deformation.
   - **OpenBone / Bone-2D / Rigby2D** for any skeletal needs (import/export Spine format).
   - Or pure Canvas/SVG procedural: draw lines with thickness, head circles, simple joint angles. Extremely lightweight and matches Stick Arena DNA.

2. **Spine (Industry Standard)**
   - Best mesh deformation, physics constraints (hair/cloth), mature runtimes (including Phaser/PixiJS for web).
   - Cost: Essential $69, Professional $379 (one-time).
   - Use if complex secondary motion is needed; otherwise overkill for pure sticks.

3. **DragonBones / LoongBones**
   - Free editor + open-source runtimes.
   - Historical free alternative; still usable via compatible runtimes.

4. **Rive**
   - Excellent for interactive state machines and web/mobile.
   - MIT runtimes. Better for UI + reactive characters than pure combat hitboxes.

**Pipeline Rules for Stick Combat:**
- Line weight consistency (1–3 px equivalent, high contrast).
- Smear frames on fast attacks (2–3 frames of stretched limbs).
- Clear hitbox visualization during development (debug overlay).
- Minimal mesh: prefer bone-driven line segments + simple shapes over textured meshes for performance and identity.
- Target: <1 ms per character animation update at 60 FPS.

## 4. Key Talks & Technical References

| Title | Source | Relevance |
|-------|--------|-----------|
| Sakurai GDC 2004 (wavedash discussion) | YouTube (reuploads) | Designer intent on emergent movement. |
| Melee physics deep dives | Various YouTube (Indie Lab, frame data explainers) | Gravity, fastfall, wavedash momentum loss. |
| Rivals of Aether design philosophy | Developer posts / Reddit | Intentional simplification of Melee tech for accessibility while keeping depth. |
| Platform fighter engine pitfalls | Community GDD / postmortems | Fixed timestep, input buffering (or lack), multi-hit, shieldstun. |

## 5. Recommended Tooling Stack for This Project

- **Physics / Frame Data Source of Truth:** libmelee characterdata + SmashWiki + I KneeData validation.
- **Animation:** Procedural stick drawing (primary) or OpenBone/Bone-2D for any skeletal polish.
- **Web Runtime:** Canvas 2D or PixiJS (already used in stick-melee). Avoid heavy skeletal if pure sticks suffice.
- **Debug:** Overlay hitboxes, hurtboxes, velocity vectors, action frames.
- **Validation:** Automated tests against known Melee frame windows (jumpsquat, L-cancel, hitlag).

## 6. Pitfalls to Avoid

- Copying Melee values without scaling to your stage size / coordinate system.
- Adding input buffer too aggressively (changes feel).
- Using full 3D-style mesh deformation on pure stick silhouettes (loses identity and performance).
- Ignoring hitlag + hitstun interaction (core to Melee combo feel).

---
*Track 4 complete. Ready for synthesis into README.md and batched commit.*
