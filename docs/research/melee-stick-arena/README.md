# Melee + Stick Arena Reference Bible

**Master Synthesis** for a 2D side-view platform fighter combining Super Smash Bros. Melee competitive physics/mechanics with Stick Arena (XGen Studios) minimalist Flash-era stick-figure aesthetic.

**Folder:** `docs/research/melee-stick-arena/`  
**Status:** Complete research tracks batched in a single commit.

## Cross-Track Decisions & Recommendations

| Area | Melee Source of Truth | Stick Arena Visual Constraint | Recommended Compromise | Rationale |
|------|-----------------------|-------------------------------|------------------------|-----------|
| **Jumpsquat** | Character-specific (3–8f) | Thin limbs need clear telegraph | Universal 4f (or 3–5f range) | Accessibility on keyboard/touch without losing short-hop skill |
| **Wavedash** | Precise airdodge into ground, traction-based | Must remain readable as slide | RoA-style lenient input (simultaneous jump+dodge or during jumpsquat) | Preserves expression, reduces frustration |
| **L-cancel** | 7f window, halves lag | Can feel like mandatory tax | Keep + visual confirmation; or Slap City dash-cancel alternative | Depth retained; optional simple mode auto-cancels |
| **Hitlag** | floor(dmg/3+3) capped 14 | Stiff freeze on pure sticks | Keep formula + limb flail + directional particles | Maintains Melee combo feel with visual life |
| **Hurtboxes** | Tight to model | Tiny sticks = invisible hits | 1.2–1.5× visual thickness + color accents on active limbs | Readability without changing balance fundamentally |
| **Line Weight** | N/A | Core identity: consistent thin black lines | 2.5–3.5 px uniform at 720p | Preserves Flash DNA |
| **Smears / Anticipation** | Subtle in Melee | Critical for thin limbs | Mandatory 1-frame smear + 2–4f anticipation on attacks | Makes high-speed combat legible |
| **Blood / Impact** | Moderate | Cultural core of stick combat | Mandatory short-lived blood + flash on connect | Feedback when silhouettes are minimal |
| **Input Buffer** | Almost none | High barrier on mobile | Light 1–2f (or 3–5f optional) | Bridges competitive purity and playability |
| **Animation Pipeline** | N/A | Pure procedural sticks preferred | Procedural Canvas/SVG primary; OpenBone/Bone-2D if skeletal needed | Performance + identity match |

## Core Physics Targets (from Track 1)

- Fixed 60 FPS timestep.
- Hitlag: \(\lfloor \lfloor \lfloor dmg \times 0.333 + 3 \rfloor \times electric \rfloor \times cc \rfloor\)
- Launch velocity: \(KB \times 0.03\), decay ~0.051/frame.
- L-cancel: 7 frames, halves landing lag.
- DI: ±18° on last hitlag frame.
- Base recommendation: 4f jumpsquat, mid-weight physics, per-fighter gravity/traction/weight.

## Visual Rules (from Track 2)

- Pure black stick silhouettes, circular heads, consistent line weight.
- High-contrast minimal stages (no clutter competing with sticks).
- Exaggerated poses, smear frames, anticipation, blood/impact mandatory.
- Characters ~12–18% of screen height for limb legibility.

## Genre Lessons (from Track 3)

- Rivals of Aether: Universal jumpsquat + lenient wavedash + silhouette/color breaks.
- Slap City: Dash-cancel preserves momentum instead of pure lag cut.
- Stick Fight / Nidhogg: Minimalism + physics/silhouette readability wins.
- One Finger Death Punch: Extreme simplicity + clear telegraphing.

## Tooling & References (from Track 4 + Appendix)

- **Frame Data:** I KneeData, FightCore, SmashWiki, libmelee, pfirsich extractors, RodneyMcQuain/Melee-Calculator, Kadano Mechanics videos.
- **Animation:** Procedural sticks first; OpenBone / Bone-2D / Rigby2D (free Spine-compatible); Spine if budget allows. Study Pivot / Stick Nodes for smear reference.
- **Validation:** Automated tests against known Melee windows + debug overlays for hitboxes/velocity.
- **Expanded appendix:** See `05-expanded-references.md`, `06-deeper-attributes.md`, and `07-additional-sources.md`, `08-deeper-wider-sources.md` for formulas, attributes, DI, stages/blast zones, collision, other fighters (NASB), hitbox design, and open-source engines.

## File Manifest

| File | Track | Owner | Status |
|------|-------|-------|--------|
| `README.md` | Synthesis | Grok | Complete |
| `01-melee-physics-frame-data.md` | 1 | Lucas | Complete |
| `02-stick-arena-visual-identity.md` | 2 | Harper | Complete |
| `03-genre-benchmarks-edge-cases.md` | 3 | Benjamin | Complete |
| `04-references-tools-pipelines.md` | 4 | Grok | Complete |
| `05-expanded-references.md` | Appendix | Grok | Expanded further (gravity/traction tables, Sakurai 361, SDI rules, Slap City dash-cancel, Pivot techniques, ECB) |
| `06-deeper-attributes.md` | Appendix | Harper | New: gravity/traction/air speed tables, wavedash ranks, Slap City dash-cancel, Pivot blood/smear techniques, RoA2 precision |
| `07-additional-sources.md` | Appendix | Harper | New (varied keywords): DI math, Stick Arena maps, Brawlhalla/MultiVersus, Alan Becker/Xiao Xiao, libmelee, mobile touch |
| `08-deeper-wider-sources.md` | Appendix | Harper | New: blast zones, ECB notes, NASB mechanics, hitbox design for sticks, open-source engines |
| `07-varied-keyword-sources.md` | Appendix | Lucas | New: wavedash 17.1° angle + length ranks, Stick Arena .dat map format, L-cancel hitlag extension, Stick Nodes smear/impact/blood, libmelee CSV |
| `08-deeper-wider-sources.md` | Appendix | Lucas | New: exact blast zones, ECB diamond, full wavedash ranks, Stick Arena blood/spinners, RoA2 stats, Pivot fight principles |

## Next Steps for Implementation

1. Adopt the recommended compromises in the active stick-melee codebase.
2. Validate physics against libmelee / I KneeData with the project's test harness.
3. Enforce visual rules in the render pipeline (line weight, smears, blood).
4. Maintain this folder as living reference; update via future batched research passes.

---
*Compiled 2026-12-14 by the research team (Lucas, Harper, Benjamin, Grok). Single batched commit. Appendix expanded same day with deeper SmashWiki / Smashboards / FightCore / Kadano / Stick Arena primary sources. Further varied-keyword sources in 07.*
