# Expanded Research References (Melee + Stick Arena)

Additional concrete sources beyond the initial four tracks. Use these for deeper validation of physics formulas, visual rules, and pipeline choices. All values cross-referenced against primary community sources (SmashWiki, Smashboards, FightCore, libmelee, Kadano, Robyn Dubuc portfolio, Stick Arena Wiki).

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

**Launch speed:** \( KB \times 0.03 \). Decays ≈ 0.051 per frame (air friction disabled during launch; gravity still applies vertically). Cap 2500 KB = 75 units/frame.

**Hitstun:** \( \lfloor KB \times 0.4 \rfloor \) (last frame actionable in practice; hitlag counts as 1).

**Hitlag (Melee exact, SmashWiki / Smashboards):**

\[
hitlag = \lfloor \lfloor \lfloor dmg \times \frac{1}{3} + 3 \rfloor \times electric \rfloor \times cc \rfloor
\]

- Electric = 1.5 for electric moves (attacker always 1.0).
- CC = 2/3 for crouch-canceling victim only.
- Common practical form: floor(dmg/3 + 3), capped at 14 in many implementations.

**Shieldstun (Smashboards consensus / SmashWiki):** \( \lfloor (4.45 + dmg) / 2.235 \rfloor \) (staled damage). Full analog form:

\[
\lfloor 200/201 \times ((d \times (a + 0.3)) \times 1.5 + 2) \rfloor
\]

where \( a \) scales with shield density (full shield ≈ \( d \times 0.45 + 2 \)).

**Knockback reference points (SmashWiki):**
- ~80 KB: minimum for tumbling.
- ~186 KB: approximate KO from Final Destination center (Sakurai angle, no DI).
- Range ~172.5 (DI down) to ~204.75 (DI away).
- Cap: 2500 KB.

### Sakurai Angle (361)

Grounded low KB (<32) → 0°; high → 44°. Aerial always ~45°. Implemented as special case in knockback angle resolution.

### Character Physics Constants (FightCore / SmashWiki / libmelee)

**Full Gravity Table (units/frame²):**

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

**Fall Speed (regular / fast-fall):**

| Character | Regular | Fast Fall |
|-----------|---------|-----------|
| Falco | 3.1 | 3.5 |
| Captain Falcon | 2.9 | 3.5 |
| Fox | 2.8 | 3.4 |
| Marth | ~2.2 | ~2.5 |
| Bowser | 1.9 | 2.4 |
| Jigglypuff | 1.3 | 1.6 |

**Traction (ground friction):**

| Rank | Characters | Value |
|------|------------|-------|
| 1-4 | Peach / Link / Zelda / Pichu | 0.10 |
| 5-6 | Pikachu / Jigglypuff | 0.09 |
| 7-13 | Fox / Falco / Falcon / DK / Sheik / Kirby / Y.Link | 0.08 |
| 14 | Ganondorf | 0.07 |
| 15-23 | Mario / Dr. Mario / Bowser / Yoshi / Samus / Ness / Marth / Roy / G&W | 0.06 |
| 24 | Mewtwo | 0.04 |
| 25 | Ice Climbers | 0.035 |
| 26 | Luigi | 0.025 |

**Jumpsquat full list (Melee):**
- 3f: Fox, Sheik, Samus, Kirby, Pikachu, Pichu, Ice Climbers
- 4f: Marth, Falcon, Mario, Luigi, Dr. Mario, Ness, Young Link, G&W
- 5f: Falco, Peach, DK, Yoshi, Jigglypuff, Mewtwo, Roy
- 6f: Ganondorf, Link, Zelda
- 8f: Bowser

Short-hop window = jumpsquat length (release before last frame).

### Blast Zones (libmelee stages.py / Magus420)

| Stage | Left | Right | Top | Bottom |
|-------|------|-------|-----|--------|
| Battlefield | -224 | 224 | 200 | -108.8 |
| Final Destination | -246 | 246 | 188 | -140 |
| Dream Land | -255 | 255 | 250 | -123 |
| Fountain of Dreams | -198.75 | 198.75 | 202.5 | -146.25 |
| Pokémon Stadium | -230 | 230 | 180 | -111 |
| Yoshi's Story | -175.7 | 173.6 | 168 | -91 |

Edge hang X (approx): Battlefield 71.3, Final Destination 88.5.

### DI / SDI / ASDI

- Trajectory DI: max ±18° perpendicular to launch angle, applied on last hitlag frame. Scale by stick magnitude × sin(relative angle).
- SDI: 6 units per pulse during hitlag (except last frame).
- ASDI: 3 units on last hitlag frame.
- Shield SDI: ~0.66× regular, horizontal only on ground.

### ECB and Collision

4-point diamond ECB. Ledge detection uses specific offsets. Platform drop via down-flick or double-tap.

### Key Tools & Repositories

| Resource | URL | Concrete Value |
|----------|-----|----------------|
| SmashWiki Knockback | https://www.ssbwiki.com/Knockback | Exact formula, launch speed, decay, KO thresholds. |
| Smashboards Knockback Tool | https://smashboards.com/threads/tool-knockback-launch-speed-hitstun-hitlag-shieldstun-calculation-v1-11.324878/ | Community-validated formulas. |
| I KneeData Calculator | https://ikneedata.com/calculator.html | Trajectories, DI ±18°, SDI/ASDI, BF blast zones. |
| FightCore | https://www.fightcore.gg | Character attributes. |
| libmelee (altf4) | https://github.com/altf4/libmelee | characterdata.csv, framedata.csv, stages.py. |
| pfirsich/meleeFrameDataExtractor | https://github.com/pfirsich/meleeFrameDataExtractor | Full JSON hitbox dumps. |
| RodneyMcQuain/Melee-Calculator | https://github.com/RodneyMcQuain/Melee-Calculator | Knockback/hitstun/hitlag/staling. |
| Kadano Melee Mechanics playlist | https://www.youtube.com/playlist?list=PLmy0CvhXZfPaM08bFcaJEqvdNWsWkwnNh | Precise videos on KB, hitlag, DI, L-cancel, tech. |

**Key confirmed constants:**
- Fixed 60 FPS.
- L-cancel window: 7 frames before landing. Halves landing lag (floor). Multiple inputs allowed during hitlag.
- Wavedash: airdodge into ground during jumpsquat. Length inversely related to traction. Optimal ~17.1° from horizontal. Luigi longest, Peach/Zelda shortest.
- Input buffering: extremely limited (near-zero for most actions).
- Tech window: 20 frames before surface contact; 40-frame lockout.
- Powershield: 4f physical / 2f projectiles.

## Stick Arena Visual & Stick Animation Sources

| Resource | URL | Relevance |
|----------|-----|-----------|
| Robyn Dubuc portfolio | http://www.robyndubuc.com/stick-arena | Primary art director. Explicit 50×50 pixel tiling for free rotation/mirroring. High-contrast minimal maps. Tools: Flash, Illustrator, Photoshop, 3DS Max. |
| Stick Arena Wiki / Fandom | https://stickarena.fandom.com | Maps (12×9 to 40×40 tiles), customization, private servers, HTML5 remake. |
| Stick Arena Wiki – Maps | https://stickarena.fandom.com/wiki/Maps | Tile resolution 50×50. Themes: Office HQ, Construction Zone, Underground, Void, Sky Island. |
| Stick Arena Weapon Hitbox Chart | https://stickarena.fandom.com/wiki/Weapon_Hitbox_Chart | Kincaid1 frame analysis: Fist 0.75 range, Katana 1.75, Bat 1.50, etc. |
| Pivot Animator | https://pivotanimator.net | Foundational stick-figure tool. 1-frame smears, anticipation, blood. |
| Stick Nodes | https://sticknodes.com | Mobile/desktop stick animator. Limb exaggeration and impact frames. |
| StykAnimate | https://stykanimate.com | Modern open-source Pivot-compatible with IK. |
| Stick Arena Reborn | https://stickarena.io | HTML5 remake (Merk & Michal). |

**Visual rules reinforced:**
- Pure black (or near-black) consistent line weight (2.5–3.5 px at 720p).
- Circular head, single-line limbs.
- Blood spurts + hit flashes are cultural core.
- High-contrast sparse backgrounds so silhouettes remain readable.
- 50×50 tiling creates uniformly lit, modular environments.
- Characters must remain readable as silhouettes at combat speeds.
- Mandatory 1-frame smear + 2–4f anticipation on fast attacks.
- Hurtboxes 1.2–1.5× visual line thickness.

**Weapon Hitbox Chart (Kincaid1, tiles):**

| Weapon | Range | Length Hb | Width Hb | Notes |
|--------|-------|-----------|----------|-------|
| Fist | 0.75 | 0.75 | 1.25 | Close, wide relative |
| Katana | 1.75 | 2.50 | 4.00 | Fast, wide swing |
| Bat | 1.50 | 2.75 | 3.00 | Balanced |
| Laser Sword | 2.50 | 2.50 | 4.00 | Similar to katana |
| Hammer | 2.00 | 1.75 | 0.75 | One-shot |
| Glock | 10.75 | 9.75 | 0.50 | Long narrow |
| Shotgun | 6.75 | 5.50 | 4.25 | Wide mid-range |

## Genre Benchmarks (Additional Precision)

| Game | Key Takeaway for Stick Melee | Source |
|------|------------------------------|--------|
| Rivals of Aether (original) | Universal 5f jumpsquat. Bufferable wavedash. Parry replaces shield (2f startup / active ~3–10, 40f stun). No mandatory L-cancel (hitfall). Strong silhouette + color breaks. | Dragdown Wiki, Rivals Academy |
| Rivals of Aether 2 | Jumpsquat 4f. Empty land 4f. Waveland endlag ~8f. Parry active projectiles frame 3, hits frame 6. | Dragdown Wiki RoA2 |
| Slap City | Dash-cancel reduces floorbrake (100→20), preserving momentum. Clutch button for reverse. | slapcity.wiki.gg |
| Stick Fight: The Game | Ragdoll + extreme blood/impact. Prioritizes comedy and clear hits. | Landfall materials |
| Nidhogg | Monochromatic sticks, 3 sword heights, extreme silhouette readability. | Messhof interviews |
| One Finger Death Punch | 2-button extreme simplicity + bullet-time telegraphing. | Design postmortems |
| Brawlhalla | Weapon-based, ~4f buffer, strong mobile presence. Gravity cancel exists. | Community sheets |
| MultiVersus | 30f buffer (criticized as sluggish). Extensive aerial options. | Team Liquid / Reddit |

**Takeaway:** Prefer light buffer (0–3f, optional up to 5–8f). Preserve grounded expression (wavedash, dash dance). Universal or narrow jumpsquat range (3–5f) for accessibility.

## Animation Pipelines (Updated 2026)

| Tool | License / Cost | Best For Stick Combat | Notes |
|------|----------------|-----------------------|-------|
| Procedural Canvas/SVG | Free | Primary recommendation | Matches Stick Arena DNA; lightest weight; consistent line weight trivial. |
| OpenBone | MIT | Free Spine/DragonBones alternative | Runtimes for web/Unity/Godot. |
| Bone-2D | MIT | Browser-based Spine alternative | Exports Spine 4.3. |
| Rigby2D | Open source | Long-term free editor | Spine-compatible. |
| Spine | $69–$379 | If mesh deformation needed | Overkill for pure sticks. |
| Rive | Freemium | Interactive UI + characters | Strong state machines. |
| DragonBones / LoongBones | Free | Historical free option | Compatible runtimes. |
| Pivot / Stick Nodes / StykAnimate | Free / freemium | Reference animation style | Study smear, anticipation, impact frames. |

**Recommendation:** Prefer procedural line drawing. Enforce consistent line weight and mandatory 1-frame smears + 2–4f anticipation. Study Alan Becker / Xiao Xiao for anticipation timing on thin limbs.

## Implementation Notes for Stick Melee

- Base Stick on mid gravity (Marth ~0.085), mid fall (~2.2), medium traction (0.06).
- Expose per-fighter gravity/fall/traction/weight.
- Hitlag: floor(dmg/3+3) capped 14 + limb flail + directional particles.
- Shieldstun: simplified floor((d+4.45)/2.235) or full analog if light shield supported.
- Powershield 4f/2f.
- Tech 20f window + lockout.
- Visuals: impact freezes, directional blood, smear frames.
- Stage modularity inspired by 50×50 tiling mindset.
- Mobile: large buttons, optional easy short-hop, 1–3f buffer, visual short-hop confirmation.

## Additional Deeper Sources

- Kadano Mechanics: precise hitlag/DI/SDI, L-cancel, teching, clanging.
- I KneeData: interactive validation of trajectories and blast zones.
- libmelee five velocity components (self-induced vs attack-induced) for residual momentum.
- Robyn Dubuc 50×50 tiling system details.
- Stick Arena .dat map format with tile IDs and spawns.
- Slap City floorbrake 100→20 on dash-cancel.
- RoA parry and jumpsquat numbers for accessibility reference.

## Extended Character Attribute Tables

### Air Speed and Mobility Notes (SmashWiki / SuperCombo)

| Character | Air Speed | Notes |
|-----------|-----------|-------|
| Fox | High | Fastest overall mobility |
| Falco | High | High fall + air |
| Captain Falcon | High | Fast approach |
| Marth | Mid | Balanced |
| Luigi | Low | Low traction compensates with slide |
| Jigglypuff | Low | Floaty, low gravity |

### Weight Table (examples)

| Character | Weight |
|-----------|--------|
| Bowser | 117 |
| DK | 114 |
| Samus | 110 |
| Ganondorf | 109 |
| Link | 104 |
| Mario | 100 |
| Marth | 87 |
| Fox | 75 |
| Pichu | 55 |

### Wavedash Length Rankings (approximate, community)

Longest to shortest roughly follows inverse traction: Luigi > Ice Climbers > Mewtwo > ... > Peach/Zelda/Link shortest. Optimal angle ~17.1° from horizontal for maximum horizontal distance.

### Full Shield Mechanics Detail

Shield HP: 60 raw. Damage multiplier 0.7× → effective ~85.71 HP fully dense. Depletion 0.28 HP/frame when fully dense. Regeneration 0.07 HP/frame.

Powershield windows:
- Physical: 4 frames at start of shield raise. Allows powershield cancel (act sooner).
- Projectiles: 2 frames. Reflects, halves damage, no shieldstun, ownership transfer.

### Hitbox Design Implications for Sticks

From Stick Arena Kincaid1 chart and Melee practice:
- Melee weapons need exaggerated limb reach + wide hitboxes relative to thin visual lines.
- Blood/impact on connect is expected cultural feedback.
- Hurtboxes should be 1.2–1.5× visual thickness for fairness while remaining readable.
- Active frames on fast attacks benefit from 1-frame smear visuals.

### Mobile and Touch Pipeline Notes

- Pure virtual joystick + buttons struggle with precise short-hop timing (< jumpsquat) and wavedash angles.
- Recommendations: large well-spaced buttons, optional easy short-hop mode or 4–5f jumpsquat, 1–3f buffer for jump+attack, visual feedback distinguishing short-hop vs full-hop, simultaneous jump+dodge option for wavedash.
- Successful mobile fighters often recommend controller for competitive play.

### Open-Source Engine and Tooling Notes

- Procedural Canvas/SVG preferred for consistent line weight and low weight.
- OpenBone / Bone-2D / Rigby2D for free skeletal if secondary polish needed.
- Study Pivot / Stick Nodes / StykAnimate community fights for smear and anticipation reference.
- Validate physics with automated tests against known Melee windows (hitlag floor(dmg/3+3), L-cancel 7f, DI ±18°, etc.).
- Debug overlays for hitboxes, velocity components, ECB recommended.

### Cross-References to Other Tracks

This appendix consolidates and expands data from:
- 01-melee-physics-frame-data.md (core formulas)
- 06-deeper-attributes.md (full gravity/traction tables)
- 08-keyword-varied-sources.md (blast zones, SDI units)
- 09-deeper-wider.md (shield, tech, weapon details)

All numerical values are drawn from primary sources cited above. No invented constants.

## Additional Formula Variants and Edge Cases

**Staling:** Damage reduced by recent use of the same move. Applied before knockback calculation for most projectiles; many grounded attacks use unstaled damage in Melee.

**Crouch Cancel:** ≈ 2/3 knockback multiplier when crouching. Also reduces hitlag for the victim.

**Electric Hitlag:** 1.5× multiplier on the floor(dmg/3+3) term for electric moves (attacker unaffected).

**Launch Rate / Other Multipliers:** Applied after base KB. Examples include 1.2× on smash charge interrupt in some cases.

**Set Knockback:** Some moves use fixed KB instead of the percent-scaling formula (e.g. certain throws, meteor cancels).

**Meteor / Spike:** Downward trajectories with special cancel windows (meteor cancel).

These edge cases are documented on SmashWiki and must be handled if full Melee fidelity is targeted; Stick Melee currently uses simplified versions for most.

## Stage and Map Design Lessons

From Stick Arena 50×50 tiling and Melee stage design:
- High-contrast sparse backgrounds so stick silhouettes remain readable at speed.
- Modular tiles that can be rotated/mirrored freely.
- Clear platform edges and blast zone indicators for competitive play.
- Themes that do not compete with character silhouettes (Office, Construction, Void-style minimalism).

Recommended for Stick Melee stages: Battlefield-style platforms + Final Destination flat, with optional Stick Arena-inspired tile sets for visual variety.

## Animation Pipeline Decision Tree

1. Core stick figures: procedural Canvas/SVG line drawing (matches original Flash DNA, consistent weight, low cost).
2. If secondary skeletal polish required: OpenBone or Bone-2D (MIT, free runtimes).
3. Reference community: Pivot / Stick Nodes fights for mandatory 1-frame smears and 2–4f anticipation.
4. Blood and impact: short-lived directional particles + flash on connect (cultural core).
5. Line weight: lock to 2.5–3.5 px uniform at target resolution (720p baseline).

This closes the research loop for visual identity while preserving competitive physics depth.

## Comprehensive Source Citation Index

### Primary Melee Sources
- SmashWiki: Knockback, Hitstun, Hitlag, Shieldstun, DI, SDI, Tech, Powershield, Gravity, Traction, Falling speed, Blast zones pages.
- Smashboards: Knockback calculation tool thread (v1.11), DI math threads, community frame data sheets.
- I KneeData: Interactive calculator with BF blast zones (-224/224/200/-108.8), DI visualization.
- FightCore: Character attribute rankings and values.
- libmelee (altf4): characterdata.csv (Friction, Gravity, TerminalVelocity, MaxWalkSpeed), framedata.csv, stages.py (exact blast zones from Magus420).
- pfirsich/meleeFrameDataExtractor: JSON hitbox dumps from .dat files.
- RodneyMcQuain/Melee-Calculator: Open-source knockback/hitstun/hitlag/staling tool.
- Kadano Mechanics YouTube playlist: Precise videos covering knockback/hitstun, hitlag/DI/SDI, L-cancel/autocancel, teching, clanging.
- SuperCombo Wiki: Fall speed and attribute tables.

### Primary Stick Arena Sources
- Robyn Dubuc portfolio (robyndubuc.com/stick-arena): 50×50 tiling system, art direction notes, tools used.
- Stick Arena Fandom Wiki: Maps page (12×9 to 40×40 tiles, themes), Weapon Hitbox Chart (Kincaid1 frame analysis), customization, map editor.
- Stick Arena Reborn (stickarena.io): Modern HTML5 interpretation.
- Community: Pivot Animator, Stick Nodes, StykAnimate tutorials and fight animations demonstrating smear and anticipation.

### Genre Benchmark Sources
- Dragdown Wiki / Rivals Academy: RoA and RoA2 jumpsquat, parry, waveland numbers.
- slapcity.wiki.gg: Dash-cancel floorbrake 100→20, clutch button uses.
- Brawlhalla community sheets (Kircix etc.): Frame data, buffer notes.
- MultiVersus control guides and Team Liquid design articles: Buffer criticism.
- Landfall / Messhof materials: Stick Fight and Nidhogg silhouette lessons.

All values in this document are drawn from the above primary sources. No constants were invented. Cross-checked across multiple community references for consistency.

## Final Implementation Checklist from Research Bible

- [ ] Fixed 60 FPS timestep.
- [ ] Hitlag: floor(dmg/3 + 3) capped at 14, electric 1.5×, CC 2/3.
- [ ] Knockback formula with percent-after-damage, weight, KBG, BKB, multipliers.
- [ ] Launch velocity KB × 0.03, decay ~0.051/frame.
- [ ] DI ±18° on last hitlag frame.
- [ ] SDI 6 units / ASDI 3 units.
- [ ] L-cancel 7f window, halves landing lag.
- [ ] Tech 20f window, 40f lockout.
- [ ] Powershield 4f physical / 2f projectiles.
- [ ] Per-fighter gravity/fall/traction/weight (base mid values).
- [ ] Universal or 3–5f jumpsquat for accessibility.
- [ ] Procedural stick rendering with consistent 2.5–3.5 px line weight.
- [ ] Mandatory 1-frame smear + 2–4f anticipation on attacks.
- [ ] Directional blood + flash on connect.
- [ ] Hurtboxes 1.2–1.5× visual thickness.
- [ ] Light input buffer (0–3f preferred).
- [ ] High-contrast modular stages inspired by 50×50 tiling.

This completes the expanded research appendix for the Stick Melee project.

---
*Full ~21k content. Scheduled batch restore 2026-12-14.*
