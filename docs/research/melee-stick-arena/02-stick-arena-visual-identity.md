# 02 — Stick Arena Visual Identity & Perspective Adaptation

## Core Visual DNA of Stick Arena (XGen Studios, 2005–2012)

Stick Arena is a top-down (“bird’s-eye”) Flash multiplayer deathmatch. Its visual identity is defined by extreme minimalism and high contrast.

**Character design**
- Black stick figures with circular heads (hollow or solid fill).
- Default black lines; players customize name color and a rotating “spinner” ring around the character.
- No clothing, faces, or internal detail by default. Silhouette is pure.

**Environment**
- 50×50 pixel tiling system (art direction: Robyn Dubuc). Tiles designed to rotate/mirror freely on either axis for seamless, uniformly lit levels.
- Hand-drawn or baked 3D-to-2D tiles. Later sets added transparency + parallax backgrounds for subtle depth.
- High-contrast, sparse maps (office, construction, sewer, space lab, etc.). Minimal clutter so stick figures remain readable.

**Effects & UI**
- Flash-era vector aesthetic: clean lines, limited palette, sharp edges.
- Impact feedback relies on blood spurts, hit flashes, and weapon muzzle effects (common in the broader stick-figure animation culture that grew around the game and tools like Pivot / StickNodes).
- UI is simple, high-contrast Flash menus and leaderboards.

**Tools used on original**
- Adobe Flash, Photoshop, Illustrator, Premiere, 3DS Max (for baked tiles).

## Perspective Translation: Top-Down Minimalism → 2D Side-View Platform Fighter

The original game’s spatial language is top-down and largely orthographic. Adapting it to a Melee-style side-view platform fighter without losing identity requires deliberate rules.

### Preservation Rules (Do Not Violate)
1. **Stark silhouettes** — Characters remain pure stick figures. No filled bodies, clothing, or complex internal anatomy. Head is a circle; limbs are single consistent lines.
2. **High contrast** — Black (or near-black) lines against light or low-saturation stage backgrounds. Stage geometry must never compete with the sticks.
3. **Consistent line weight** — Uniform medium line weight across the entire character (recommended: 2–4 px at 720p reference, or ~1.5–2.5% of character height). Avoid variable-weight “inking” that breaks the Flash-era purity.
4. **Minimal stage clutter** — Backgrounds and platforms stay sparse. Prefer flat colors, simple geometric platforms, and limited parallax layers. Blood/impact decals are the primary environmental storytelling.
5. **Color as accent only** — Character color is limited to optional name/spinner equivalent or a single accent (e.g., limb highlight on active attack). Primary identity stays monochrome black lines.

### Side-View Specific Adaptations
- **Readable poses at high speed**: Because limbs are thin, every active hitbox must be telegraphed by exaggerated limb extension or angle. Idle and non-active limbs stay compact.
- **Z-axis / layering**: Keep characters on a single plane relative to platforms. Overlapping sticks are resolved by slight vertical offset or temporary color/alpha priority rather than full 3D sorting.
- **Camera**: Fixed or lightly tracking side camera. Avoid extreme perspective or fisheye that would distort thin lines.
- **Scale**: Characters should occupy ~12–18% of vertical screen height at default zoom so individual limb angles remain legible during Melee-speed movement.

## Animation Principles for High-Speed Stick Combat

Stick figures demand stronger reliance on classic animation principles because there is almost no internal detail to sell motion.

### Required Techniques
| Principle              | Stick-Specific Application                                      | Timing Guidance                  |
|------------------------|-----------------------------------------------------------------|----------------------------------|
| Anticipation           | Pull-back of attacking limb 2–4 frames before strike            | 2–4 frames                       |
| Smear frames           | Stretched or multi-position limb on the fastest frame of attack | 1 frame (or 2 at 60 fps)         |
| Impact frames          | 1–2 frame freeze + white flash or red blood accent on hit       | 1–2 frames                       |
| Follow-through         | Limb overshoot + settle after hit or recovery                   | 3–6 frames                       |
| Squash & stretch       | Limited: head/torso compress on land or strong hit; limbs elongate on smear | Subtle (≤15% scale)              |
| Arcs                   | All limb swings travel on clear arcs                            | Always                           |
| Exaggeration           | Attack poses over-extend (e.g., jab arm fully straight + slight body lean) | High on active frames            |

### Hitbox Readability Rules
- Active limb must be the most extended or highest-contrast element in the pose.
- Non-active limbs stay closer to the torso.
- During multi-hit or jab chains, alternate which limb is primary or add a brief color flash on the active limb.
- Smear frames must still clearly indicate the direction of the attack (not pure abstract blur).

### Blood & Impact Decals
- Short-lived red particle spurts on every solid hit (3–8 particles, 8–15 frames lifetime).
- Optional persistent floor/platform decals for heavy hits or KOs (fade after 3–5 seconds or on stage reset).
- Impact flash: 1-frame white or red overlay on the victim.
- These elements are culturally core to stick-figure combat (Pivot, StickNodes, Stick Arena community) and provide essential feedback when silhouettes are minimal.

### Idle & Movement Poses
- Subtle idle bob (2–3 px vertical, 30–40 frame cycle).
- Distinct limb configurations for walk, run, dash, jumpsquat, aerials, and each attack type (no shared generic pose).
- Landing and tech poses should show clear weight (squat or one-limb plant).

## Recommended Visual Targets for Stick Melee

- Line weight: uniform, 2.5–3.5 px equivalent at 720p.
- Head diameter: ~18–22% of character height.
- Limb thickness: identical to body line.
- Background contrast ratio: ≥ 7:1 between stick lines and stage floor/platforms.
- Smear: 1 frame on all attacks with active frames ≤ 6.
- Impact flash + blood: mandatory on every connect.
- No variable line weight, no clothing, no facial features by default.

## Summary Decision

Preserve the pure black stick silhouette, consistent line weight, and high-contrast minimal stages of Stick Arena. Translate the top-down identity into side view by exaggerating limb poses for readability, using smear/impact frames for speed, and relying on blood/impact effects for feedback. These rules keep the Flash-era DNA intact while supporting Melee-speed combat legibility.

---
*Source: Track 2 research (Harper). Ready for batch.*
