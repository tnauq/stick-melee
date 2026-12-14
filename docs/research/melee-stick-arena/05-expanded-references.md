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

### Additional Notes
- Sakurai angle (361): Grounded low KB (<32) → 0°; high → 44°. Aerial always ~45°.
- SDI: 6 units per pulse; ASDI 3 units.
- ECB: 4-point diamond for collision.
- Slap City dash-cancel: floorbrake 100→20.
- Pivot: 1-frame smears, onion skin, blood on impact.

---
*Further expanded 2026-12-14 with precise SmashWiki gravity/traction tables, wavedash rankings, RoA frame precision, and Stick Arena primary art-director details. Full local content restored.*
