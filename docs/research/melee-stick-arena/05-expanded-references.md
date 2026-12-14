# Expanded Research References (Melee + Stick Arena)

Additional concrete sources beyond the initial four tracks. Use these for deeper validation of physics formulas, visual rules, and pipeline choices. All values cross-referenced against primary community sources.

## Melee Physics & Frame Data (Deep Sources)

### Core Formulas (Authoritative)

**Knockback (Melee onward, SmashWiki):**

\[
KB = \left( \left( \left( \left( \frac{p}{10} + \frac{p \times d}{20} \right) \times \frac{200}{w + 100} \times 1.4 \right) + 18 \right) \times \frac{KBG}{100} \right) + BKB \right) \times r
\]

- \( p \): Victim percent *after* damage is applied (floored pre-hit % + sum of hitbox damages that frame, including staling).
- \( d \): Attack damage (full unstaled for most moves in Melee; projectiles use staled).
- \( w \): Victim weight (100 for weight-independent moves, e.g. most throws).
- \( KBG \): Knockback growth / 100.
- \( BKB \): Base knockback.
- \( r \): Multipliers (crouch cancel ≈ 0.6667×, smash charge interrupt 1.2×, launch rate, etc.).

**Launch speed:** \( KB \times 0.03 \). Decays ≈ 0.051 per frame (air friction disabled during launch; gravity still applies vertically).

**Hitstun:** \( \lfloor KB \times 0.4 \rfloor \) (last frame actionable in practice; hitlag counts as 1).

**Hitlag (Melee exact, SmashWiki / Smashboards):**

\[
hitlag = \lfloor \lfloor \lfloor dmg \times \frac{1}{3} + 3 \rfloor \times electric \rfloor \times cc \rfloor
\]

- Electric = 1.5 for electric moves (attacker always 1.0).
- CC = 2/3 for crouch-canceling victim only.
- Common practical form: floor(dmg/3 + 3), capped at 14 in many implementations.

**Shieldstun (Smashboards consensus):** \( \lfloor (4.45 + dmg) / 2.235 \rfloor \) (staled damage).

**Knockback reference points (SmashWiki):**
- ~80 KB: minimum for tumbling.
- ~186 KB: approximate KO from Final Destination center (Sakurai angle, no DI).
- Range ~172.5 (DI down) to ~204.75 (DI away).
- Cap: 2500 KB (launch speed 75 units/frame).

### Key Tools & Repositories

| Resource | URL | Concrete Value |
|----------|-----|----------------|
| SmashWiki Knockback | https://www.ssbwiki.com/Knockback | Exact formula, launch speed, decay, KO thresholds, set-knockback examples. |
| Smashboards Knockback Tool thread | https://smashboards.com/threads/tool-knockback-launch-speed-hitstun-hitlag-shieldstun-calculation-v1-11.324878/ | Community-validated hitstun/hitlag/shieldstun formulas. |
| I KneeData Calculator | https://ikneedata.com/calculator.html | Interactive trajectories, DI ±18°, SDI/ASDI, BF blast zones (-224/224/200/-108.8), staling, crouch cancel. |
| FightCore | https://www.fightcore.gg | Character attributes (weight, gravity, walk/run, jumpsquat, wavedash rank). |
| libmelee (altf4) | https://github.com/altf4/libmelee | characterdata.csv, framedata.csv. Python API for exact values. |
| pfirsich/meleeFrameDataExtractor | https://github.com/pfirsich/meleeFrameDataExtractor | Full JSON hitbox dumps from .dat files. |
| RodneyMcQuain/Melee-Calculator | https://github.com/RodneyMcQuain/Melee-Calculator | Knockback, hitstun, hitlag, staling, frame advantage calculator. |
| SuperCombo Melee Attributes | https://wiki.supercombo.gg/w/Super_Smash_Bros._Melee/Attributes | Fall speed, gravity rankings, weight tables. |
| Kadano Melee Mechanics playlist | https://www.youtube.com/playlist?list=PLmy0CvhXZfPaM08bFcaJEqvdNWsWkwnNh | Precise videos on knockback/hitstun, hitlag/DI/SDI, L-cancel/autocancel, teching, clanging. |

### Character Physics Constants (examples from FightCore / SmashWiki / community sheets)

| Character | Weight | Gravity | Fall Speed | Jumpsquat | Notes |
|-----------|--------|---------|------------|-----------|-------|
| Fox | 75 | 0.23 | 2.8 / 3.4 FF | 3 | Highest gravity, short squat |
| Marth | 87 | ~0.085–2.2* | mid | 4 | Common reference |
| Luigi | 100 | low | low | 4 | Very low traction |
| Bowser | 117 | 0.13 | 1.9 | 8 | Longest squat, heaviest |
| Falco | — | 0.17 | 3.1 / 3.5 FF | 5 | Highest fall speed |

*Units vary by source (some list gravity as units/frame², others scaled). Use FightCore / libmelee for production values.

**Jumpsquat full list (Melee, community consensus):**
- 3f: Fox, Sheik, Samus, Kirby, Pikachu, Pichu, Ice Climbers
- 4f: Marth, Falcon, Mario, Luigi, Dr. Mario, Ness, Young Link, G&W
- 5f: Falco, Peach, DK, Yoshi, Jigglypuff, Mewtwo, Roy
- 6f: Ganondorf, Link, Zelda
- 8f: Bowser

Short-hop window = jumpsquat length (release before last frame).

**Key confirmed constants:**
- Fixed 60 FPS.
- DI: up to ±18° perpendicular to launch angle, applied on last hitlag frame. Magnitude + perpendicularity scale effect.
- L-cancel window: 7 frames before landing. Halves landing lag (floor). Multiple inputs allowed during hitlag.
- Wavedash: airdodge into ground during jumpsquat. Length inversely related to traction. Optimal ~17.1° from horizontal.
- Input buffering: extremely limited (near-zero for most actions).

## Stick Arena Visual & Stick Animation Sources

| Resource | URL | Relevance |
|----------|-----|-----------|
| Robyn Dubuc portfolio | http://www.robyndubuc.com/stick-arena | Primary art director (XGen Studios). Explicit 50×50 pixel tiling system designed for free rotation/mirroring. High-contrast minimal maps. Tools: Flash, Illustrator, Photoshop, 3DS Max. |
| Stick Arena Wiki / Fandom | https://stickarena.fandom.com | Maps (12×9 to 40×40 tiles), customization (color + spinner), private servers, HTML5 remake notes. |
| Stick Arena Wiki – Maps | https://stickarena.fandom.com/wiki/Maps | Tile resolution 50×50. Themes: Office HQ, Construction Zone, Underground, Void, Sky Island. Map .dat format examples. |
| Jayisgames 2005 review | https://jayisgames.com/review/stick-arena.php | Contemporary praise for smooth stick animations and polished Flash graphics. |
| Pivot Animator | https://pivotanimator.net | Foundational stick-figure animation tool. Community combat relies on 1-frame smears, anticipation, and blood. |
| Stick Nodes | https://sticknodes.com | Mobile/desktop stick animator inspired by Pivot. Large fight-animation community; reference for limb exaggeration and impact frames. |
| StykAnimate | https://stykanimate.com | Modern open-source Pivot/Stick Nodes compatible tool with IK and timeline. |
| Stick Arena Reborn | https://stickarena.io | HTML5 remake (Merk & Michal). Useful modern side-view interpretation of the original aesthetic. |
| XGen Studios history | Various (Delisted Games, Steam) | Original 2005 release, Dimensions 2012, Steam 2018, servers shut down Nov 2023. |

**Visual rules reinforced:**
- Pure black (or near-black) consistent line weight.
- Circular head, single-line limbs.
- Blood spurts + hit flashes are cultural core of stick combat.
- High-contrast sparse backgrounds so silhouettes remain readable.
- 50×50 tiling creates uniformly lit, modular environments.
- Characters must remain readable as silhouettes at combat speeds.

## Genre Benchmarks (Additional Precision)

| Game | Key Takeaway for Stick Melee | Source |
|------|------------------------------|--------|
| Rivals of Aether (original) | Universal 5f jumpsquat. Bufferable wavedash (jump + airdodge). Parry replaces shield (2f startup / active ~3–10, 40f stun). No mandatory L-cancel (hitfall instead). Strong silhouette + color breaks. | Dragdown Wiki, Rivals Academy, developer materials |
| Rivals of Aether 2 | Jumpsquat 4f. Empty land 4f. Waveland endlag ~8f. Parry active projectiles frame 3, hits frame 6. | Dragdown Wiki RoA2 |
| Slap City | Dash-cancel reduces floorbrake (100→20), preserving momentum instead of pure lag cut. Clutch button for reverse. | slapcity.wiki.gg |
| Stick Fight: The Game | Ragdoll + extreme blood/impact. Prioritizes comedy and clear hits over precision. | Landfall materials |
| Nidhogg | Monochromatic sticks, 3 sword heights, extreme silhouette readability. Sequel moved to detailed skeletal when pipeline changed. | Messhof interviews |
| One Finger Death Punch | 2-button extreme simplicity + bullet-time telegraphing. | Design postmortems |

## Animation Pipelines (Updated 2026)

| Tool | License / Cost | Best For Stick Combat | Notes |
|------|----------------|-----------------------|-------|
| Procedural Canvas/SVG | Free | Primary recommendation | Matches Stick Arena DNA; lightest weight; consistent line weight trivial. |
| OpenBone | MIT | Free Spine/DragonBones alternative | Runtimes for web/Unity/Godot. |
| Bone-2D | MIT | Browser-based Spine alternative | Exports Spine 4.3, imports DragonBones. |
| Rigby2D | Open source | Long-term free editor | Spine-compatible, free runtimes. |
| Spine | $69–$379 | If mesh deformation needed | Industry standard; overkill for pure sticks. |
| Rive | Freemium | Interactive UI + characters | Strong state machines; less ideal for pure hitbox combat. |
| DragonBones / LoongBones | Free | Historical free option | Still usable via compatible runtimes. |
| Pivot / Stick Nodes / StykAnimate | Free / freemium | Reference animation style | Study smear, anticipation, and impact frames from community fights. |

**Recommendation remains:** Prefer procedural line drawing for the core stick figures. Use OpenBone/Bone-2D only if secondary skeletal polish is required. Enforce consistent line weight (2.5–3.5 px at 720p) and mandatory 1-frame smears + 2–4f anticipation on fast attacks.

## Deeper Attribute Tables (Melee Physics)

### Gravity (Melee, units/frame² — SmashWiki)
Higher gravity reaches terminal fall speed faster. Independent of max fall speed.

| Character | Gravity | Notes |
|-----------|---------|-------|
| Fox | 0.23 | Highest (playable) |
| Falco | 0.17 | |
| Captain Falcon / Bowser / Ganondorf | 0.13 | |
| Sheik | 0.12 | |
| Link / Pikachu / Pichu / Young Link | 0.11 | |
| Donkey Kong / Ice Climbers | 0.10 | |
| Mario / Dr. Mario / G&W | 0.095 | |
| Marth | 0.085 | |
| Luigi | 0.069 | |
| Jigglypuff | 0.064 | Lowest playable |

### Fall Speed (examples — SuperCombo / SmashWiki)
Max downward speed (regular / fast-fall).

| Character | Regular | Fast Fall | Increase |
|-----------|---------|-----------|----------|
| Falco | 3.1 | 3.5 | 12.9% |
| Captain Falcon | 2.9 | 3.5 | 20.7% |
| Fox | 2.8 | 3.4 | 21.4% |
| Marth | ~2.2 | ~2.5 | ~14% |
| Bowser | 1.9 | 2.4 | 26.3% |
| Jigglypuff | 1.3 | 1.6 | 23.1% |

### Traction / Ground Friction (Melee — community tables)
Higher = stops faster, shorter wavedash.

| Character | Traction | Notes |
|-----------|----------|-------|
| Peach / Link / Zelda / Pichu | 0.10 | Highest |
| Fox / Falco / Falcon / Sheik / Kirby | 0.08 | |
| Mario / Bowser / Marth / Roy / Yoshi | 0.06 | |
| Luigi | 0.025 | Lowest (longest wavedash) |

### Air Friction
Aerial equivalent of traction. Applies when not holding horizontal or in hitstun. Values vary by source scale; low friction = longer horizontal travel after release. See SmashWiki Air_friction and community sheets for per-character numbers. Air friction is disabled during pure knockback launch decay.

### Pivot / Stick Nodes Style Rules for Combat
- **Impact / smear frames:** 0 inbetweens (1 frame at 24 fps) for hits, flashes, and extreme stretches. Community fights rely on these for readability of thin limbs.
- **Limb motion:** Treat arms/legs like flags — outer joints travel farther and faster than inner ones. Move multiple joints.
- **Anticipation + freeze:** 2–4 frames of wind-up, then 1-frame impact freeze + smear + blood/flash. Follow-through after.
- **Onion skin + key poses first:** Set contact / extreme / recovery poses, then inbetweens. Constant easing for snappy stick combat.
- Tools: Pivot Animator (classic .piv), Stick Nodes, StykAnimate (imports both, adds IK + effects).

### RoA2 Notes (Dragdown Wiki)
- Universal **4-frame jumpsquat** for all characters.
- Empty land = 4 frames. Waveland endlag character-specific (~6–12, often ~8).
- Fastfall: tap down past hard-press threshold (~0.8) while falling.
- Gravity and max fall speed are character-specific (different units/scale from Melee). Examples: Zetterburn gravity 1.4 / max fall 28; Olympia high fall; Wrastor low gravity.

---

*Appendix expanded 2026-12-14 (further with precise gravity/fall/traction tables and Pivot style rules). Complements the four main tracks. All values cross-referenced against SmashWiki, SuperCombo, Smashboards, FightCore, libmelee, I KneeData, Kadano Mechanics, Robyn Dubuc portfolio, Stick Arena Wiki, and Dragdown Wiki.*


## Precise Melee Attribute Tables (SmashWiki / SuperCombo / FightCore)

### Gravity (units/frame², Melee)
Higher gravity reaches terminal fall speed faster and reduces jump height for the same initial velocity. Fox highest, Jigglypuff lowest.

| Rank | Character | Gravity |
|------|-----------|---------|
| 1 | Fox | 0.23 |
| 2 | Falco | 0.17 |
| 3–5 | Captain Falcon / Bowser / Ganondorf | 0.13 |
| 6 | Sheik | 0.12 |
| 7 | Roy | 0.114 |
| 8–11 | Link / Pikachu / Pichu / Young Link | 0.11 |
| 12–13 | DK / Ice Climbers | 0.1 |
| 14–16 | Mario / Dr. Mario / G&W | 0.095 |
| 17 | Yoshi | 0.093 |
| 18 | Ness | 0.09 |
| 19 | Marth | 0.085 |
| 20 | Mewtwo | 0.082 |
| 21–22 | Kirby / Peach | 0.08 |
| 23 | Zelda | 0.073 |
| 24 | Luigi | 0.069 |
| 25 | Samus | 0.066 |
| 26 | Jigglypuff | 0.064 |

Source: https://www.ssbwiki.com/Gravity

### Fall Speeds (Melee)
Falco fastest regular/fastfall (3.1 / 3.5). Jigglypuff slowest (1.3 / 1.6). Fox 2.8 / 3.4.

### Traction / Ground Friction (Melee)
Lower traction = longer slide / wavedash. Doubled when horizontal velocity exceeds walk speed (except during Dash / RunBrake). Enables longer wavedash/waveland with higher walk speed.

| Rank | Character | Traction |
|------|-----------|----------|
| 1–4 (highest) | Link / Peach / Pichu / Zelda | 0.1 |
| 5–6 | Jigglypuff / Pikachu | 0.09 |
| 7–13 | Falcon / DK / Falco / Fox / Kirby / Sheik / Young Link | 0.08 |
| 14 | Ganondorf | 0.07 |
| 15–23 | Bowser / Mario / Dr. Mario / Marth / G&W / Ness / Roy / Samus / Yoshi | 0.06 |
| 24 | Mewtwo | 0.04 |
| 25 | Ice Climbers | 0.035 |
| 26 (lowest) | Luigi | 0.025 |

Source: https://www.ssbwiki.com/Traction

### Wavedash Length Rankings (Melee, longest to shortest)
Inverse to traction. Optimal angle ≈ 17.1° from horizontal (or ~73.5° from pure down). Closest to ground + lowest traction = longest.

1. Luigi  
2. Ice Climbers  
3. Mewtwo  
4. Marth  
5. Yoshi  
...  
Shortest: Peach / Zelda  

Sources: SmashWiki Wavedash, Liquipedia, community rankings. Length also depends on how close to ground at airdodge and stick angle.

### Additional Confirmed Mechanics
- L-cancel: 7-frame window before landing; halves landing lag (floor). Multiple inputs during hitlag allowed (Kadano).
- DI: ±18° max, applied on last hitlag frame. Magnitude and perpendicularity scale strength. Cardinals/notches preferred.
- SDI/ASDI: position nudge during hitlag; ASDI on last frame. Does not reduce KB.
- Hitlag formula exact: ⌊⌊⌊dmg/3 + 3⌋ × electric⌋ × cc⌋. Electric 1.5 (victim only in Melee for some sources; confirm per move). CC 2/3 victim only.
- Launch: velocity = KB × 0.03; decays ~0.051/frame. Tumble threshold ~80 KB.

## Stick Arena Visual DNA (Primary Sources)

- **Robyn Dubuc (art director)**: 50×50 pixel tiling system. Tiles designed to tile freely under any rotation or mirroring on either axis for uniform lighting. Mix of hand-drawn and 3D-rendered baked tiles. Later sets used transparency + parallax. High-contrast minimal maps so stick silhouettes remain readable. Tools: Photoshop, Illustrator, Flash, 3DS Max.  
  Source: http://www.robyndubuc.com/stick-arena

- **Stick Arena Wiki Maps**: Each tile 50×50. Maps 12×9 to 40×40 tiles. Themes: Office HQ, Construction Zone, Underground, Void, Sky Island. Up to 8 spawns.  
  Source: https://stickarena.fandom.com/wiki/Maps

- **Animation style references**: Pivot Animator and Stick Nodes community fights rely on 1-frame smears, strong anticipation (2–4f), exaggerated limb poses, and blood/impact flashes. Consistent thin black line weight. Circular heads.  
  Tools: Pivot, Stick Nodes, StykAnimate.

- HTML5 remake: https://stickarena.io (community, based on Ballistick/Dimensions).

## Genre Benchmarks – Deeper Numbers

### Rivals of Aether (original)
- Universal 5-frame jumpsquat. Short-hop by releasing early.
- Parry: 2-frame startup, active frames 3–10, endlag to 30, 40-frame stun added to end of attack (or helpless in air). Projectiles can be reflected. Hurtbox = standing.
- Wavedash: jump + airdodge (bufferable). Length character-specific via waveland time/friction.
- No mandatory L-cancel; hitfall instead. Silhouette + color breaks for readability.

### Rivals of Aether 2
- Universal 4-frame jumpsquat.
- Empty land: 4 frames.
- Waveland endlag ~8 frames.
- Parry: projectiles active frame 3; non-projectiles / post-shieldstun frame 6.
- Sources: Dragdown Wiki, Rivals Academy, community frame data sheets.

### Slap City
- Dash-cancel reduces floorbrake (100 → 20), preserving momentum rather than pure lag cut. Clutch button for reverse momentum.
- Source: slapcity.wiki.gg

## Additional Tools & Repositories
- libmelee characterdata.csv: Gravity, TerminalVelocity, Friction, etc. (exact runtime values).
- pfirsich/meleeFrameDataExtractor: full hitbox JSON from .dat files.
- RodneyMcQuain/Melee-Calculator: knockback, hitstun, hitlag, staling, frame advantage.
- SuperCombo Melee Attributes: fall speed, gravity, weight tables.
- Kadano Melee Mechanics playlist: precise frame-advance explanations of hitlag/DI/SDI, L-cancel, clanging, teching.
- I KneeData: interactive trajectories, DI ±18°, BF blast zones (-224/224/200/-108.8).

**Recommendation for Stick Melee remains:** Universal ~4f jumpsquat for accessibility, preserve Melee-style L-cancel and wavedash (with light buffer for touch), procedural Canvas/SVG sticks with mandatory 1-frame smears + 2–4f anticipation, high-contrast sparse stages, blood/impact on connect. Target mid-weight physics (Marth-like gravity ~0.085, traction ~0.06).

---
*Further expanded 2026-12-14 with precise SmashWiki gravity/traction tables, wavedash rankings, RoA frame precision, and Stick Arena primary art-director details.*


## Additional Sources (Keyword Variation Pass)

### Sakurai Angle (361) – Melee Exact (SmashWiki)
Coded as 361°. Behavior depends on grounded vs aerial and knockback strength:
- **Grounded**: Low KB (<32) → 0° (horizontal, no lift). High KB (≥32.1) → 44°. Extremely sharp transition; linear scaling only in the tiny 32–32.1 window.
- **Aerial**: Always ~45° regardless of KB.
Purpose: Allows grounded neutral without semi-spike KOs at low percent.  
Source: https://www.ssbwiki.com/Sakurai_angle

### SDI / Multi-hit Rules (Melee)
- One SDI pulse per hitlag frame except the last (reserved for ASDI).
- Each analog SDI pulse moves ~6 units; ASDI ~3 units.
- Requires stick travel (neutral→cardinal, cardinal→diagonal, etc.). Holding a direction does not register multiple pulses. C-stick can register every frame.
- Impossible with <2 frames of hitlag. Extremely strong against multi-hit moves that keep the opponent stationary (rapid jab, Samus usmash).
- “Wank DI” / quarter-circle method for consistent multi-SDI.
Sources: SmashWiki SDI, melee.guru, community guides.

### Environment Collision Box (ECB)
Diamond-shaped (four directional points: top/bottom/left/right) used for stage collision, separate from hurtboxes. Updates roughly with model. Key for ledge tech (smaller ECB on regrab without fastfall = earlier ledgedash), no-impact land, etc.  
Source: Kadano-style mechanics videos, community explanations.

### Slap City Dash Cancel (Precise)
- Input: Defend or Clutch button up to 20 frames before landing with an aerial.
- Effect: Reduces floorbrake from 100 → 20 for the landing animation duration. Preserves aerial momentum (slide farther). Does **not** reduce landing lag.
- Wavedash/waveland: 10-frame landing lag; floorbrake reduced during that window.
- Clutch button: Forces dash, can reverse momentum on certain specials/airs, extends moonwalk, prevents fastfall, used for dash-cancel.
Source: https://slapcity.wiki.gg/wiki/Mechanics

### Pivot Animator Techniques (Community Practice)
- **Onion skins**: Essential. Show previous (and optionally future) frames semi-transparent. Used to judge movement distance and create “onion skin trailing” for momentum (outer joints travel farther).
- **Impact frames**: Freeze or extreme pose for 1 frame at contact + blood particles + smear. Blood often animated as mass → particle spray.
- **Key poses first**, then in-betweens. Small changes for smooth motion; large jumps for speed.
- Consistent thin black lines, circular heads. Segment stretching (Ctrl-drag) used sparingly for stretch/smear.
Sources: Pivot help docs, community tutorials (onion skin trailing, blood packs).

### Confirmed Hitlag Formula (Melee, SmashWiki)
\[
hitlag = \lfloor \lfloor \lfloor dmg / 3 + 3 \rfloor \times electric \rfloor \times cc \rfloor
\]
- Electric = 1.5× (victim only in Melee; attacker always 1.0).
- Crouch cancel = ≈0.6667× (victim only).
- Uses staled damage. Practical implementations often cap at 14.

### Other Useful References
- I KneeData still the best interactive trajectory tool (DI ±18°, stage blast zones, staling).
- libmelee characterdata.csv for exact Gravity / TerminalVelocity / Friction values.
- Kadano Melee Mechanics playlist for frame-advance deep dives on hitlag/DI/SDI/L-cancel/clanging.

**Implementation note for Stick Melee:** Sakurai angle (361) should be implemented for grounded low-KB horizontal sends. SDI should allow one nudge per hitlag frame (except last). Visuals should prioritize 1-frame impact freezes + directional blood/smears over smooth in-betweens on fast attacks. Slap City-style dash-cancel (momentum preserve instead of pure lag cut) remains a strong alternative to mandatory L-cancel for mobile accessibility.

---
*Keyword-variation research pass 2026-12-14. New sources: SmashWiki Sakurai angle, Slap City wiki, Pivot community docs, SDI guides, ECB explanations.*


### L-Cancel + Hitlag Interaction (Melee)
If an L-cancel is input on any frame of hitlag, the game treats it as input on that frame **and every subsequent hitlag frame**. This effectively extends the usable window when landing soon after hitlag. Multiple inputs during hitlag are accepted.  
Source: Community frame-advance analysis (Kadano-related, churchofsp, YouTube deep dives).

### Stick Nodes Community Resources
- Dedicated smear packs and blending tutorials for fast attacks (1-frame stretched limbs).
- Blood splatter movieclips widely used for impact feedback.
- Consistent with Pivot: impact freeze + directional particles + onion skin for trailing.

---
*Additional keyword sources incorporated. Research folder now contains dense, cross-referenced concrete numbers and visual rules ready for implementation.*
