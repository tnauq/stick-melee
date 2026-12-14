# 07 - Additional Sources (Different Keywords)

New references found via varied search terms: DI math deep-dives, Stick Arena map systems, other platform fighters (Brawlhalla/MultiVersus), stick animation masters (Alan Becker / Xiao Xiao), libmelee internals, and mobile touch considerations.

## Deeper Melee DI Math

From Smashboards "How to DI (almost) Every Move in Melee" and related threads:

- Max trajectory deviation ≈ 18° at full perpendicular stick.
- Effective DI angle change ≈ 18 * sin(θ) where θ is the angle between stick and knockback trajectory (perpendicular = 90° → full 18°).
- Octagonal gate: cardinals and notches preferred. Some angles near pure vertical/horizontal have reduced max DI because no true perpendicular is available on the stick gate.
- Double Stick DI (DSDI) and Multiple SDI (MSDI) can further shift position during hitlag. Magus and Kadano videos detail thresholds.
- Sources: Smashboards DI threads, Kadano "Hitlag and DI" + "Teching and advanced DI" videos, I KneeData for visualization.

**Practical note for Stick Melee:** Implement perpendicular component only on last hitlag frame. Scale by stick magnitude * sin(relative angle). Cardinals should feel strongest.

## Stick Arena Map & Tiling Details

- 50×50 pixel tiles. Maps 12×9 minimum to 40×40 maximum tiles.
- Tiles designed to rotate and mirror freely while still tiling cleanly (Robyn Dubuc).
- Themes: Office HQ, Construction Zone, The Underground, The Void, Sky Island. Later sets had transparency + parallax backgrounds.
- Map data in .dat files with tile IDs, spawns (up to 8 player/weapon), weapon timers.
- In-game map editor + external tools (map viewers, timer adjusters).
- HTML5 remakes and community map editors (e.g. mapeditor.netlify.app) exist for modern reference.
- Sources: Stick Arena Wiki (Maps, Map Editor pages), Robyn Dubuc portfolio, stickarena.io, various YouTube remake editor demos.

## Other Platform Fighters

### Brawlhalla
- Free-to-play, cross-play. Weapon-based legend system.
- Dash cancel / clutch-like options. Input buffer ≈ 4 frames.
- Extensive community frame data sheets (Kircix Google Sheet for 7.05+).
- Strong mobile presence; precise analog or D-pad preferred over pure touch for spacing.

### MultiVersus
- 30-frame input buffer (widely criticized as too high; makes the game feel sluggish).
- Extensive aerial options (2 jumps + 2 air dodges + specials per airtime). Can cancel dodge into jump to preserve momentum.
- No traditional grab/throw in early versions. Cooldowns on some specials.
- Movement expression is more aerial-focused than grounded Melee-style dash dance.
- Sources: Team Liquid article on platform fighter design, Reddit buffer complaints, control guides.

**Takeaway:** Keep Stick Melee buffer light (0–3f preferred, max 5–8f optional). Avoid 30f buffers. Preserve grounded movement expression (wavedash, dash dance) alongside aerials.

## Stick Animation Masters

### Alan Becker (Animator vs. Animation)
- Emphasizes anticipation: lean opposite direction before big movement (run, jump, attack).
- Squash & stretch on fast motion even for sticks.
- Key poses first, then inbetweens with easing (slow in/out).
- Adobe Animate workflow; courses available.
- Sources: His own tutorial videos on the 12 principles applied to sticks, "How I Animate Stick Figures Like Alan Becker".

### Zhu Zhiqiang (Xiao Xiao)
- Early viral stick fight style (Newgrounds era). Martial-arts influenced posing.
- Clean silhouettes and impact timing still influential.

### Practical rules for Stick Melee
- 2–6f anticipation (crouch, arm wind-up, head look) before attacks.
- 1-frame smear or stretched limb on the fastest frames.
- Impact freeze + blood/flash on connect.
- Onion skin / previous-frame reference essential during development.
- Tools: Pivot, Stick Nodes, StykAnimate, Adobe Animate.

## libmelee Internals

- `characterdata.csv`: Friction, Gravity, TerminalVelocity, MaxWalkSpeed, etc. Loaded at runtime.
- `framedata.csv`: Per-frame hitboxes, IASA, offsets.
- Five velocity components tracked (self-induced vs attack-induced, ground/air). Critical for residual momentum after techs.
- Sources: libmelee GitHub (altf4), DeepWiki summaries, readthedocs FrameData class.

## Mobile Touch Considerations

- Pure virtual joystick + buttons struggle with precise short-hop timing and wavedash angles.
- Successful mobile fighters (Brawlhalla) often recommend controller or emphasize simpler execution.
- Recommendations for Stick Melee:
  - Large, well-spaced on-screen buttons.
  - Optional "easy short-hop" mode or slightly longer jumpsquat (4–5f).
  - Buffer 1–3f for jump + attack.
  - Visual feedback on short-hop vs full-hop.
  - Consider clutch-style or simultaneous jump+dodge input for wavedash accessibility.
- Sources: Mobile fighting game comparisons, HeroVersus swipe experiments, Brawlhalla mobile notes.

## Cross-Track Recommendation Updates

- Prioritize light input buffer and clear anticipation/smear over pure Melee zero-buffer purity for mobile.
- Use Stick Arena 50×50 tiling mindset for stage modularity and high-contrast readability.
- Study Alan Becker anticipation timing for thin-limb telegraphing.
- Pull exact gravity/friction from libmelee CSV when implementing per-fighter physics.

---
*Compiled 2026-12-14 via keyword-varied searches. Complements previous tracks and appendices.*
