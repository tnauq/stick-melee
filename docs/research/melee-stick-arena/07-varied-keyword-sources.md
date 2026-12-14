# 07 - Additional Sources via Varied Keywords (Wavedash, Map Tiling, Smear/Impact, L-Cancel Hitlag)

Gathered with alternate search terms for broader coverage.

## Wavedash Technical Details (Melee)

- Length inversely proportional to traction. Luigi longest, Peach/Zelda shortest. (SmashWiki, Liquipedia, Smashpedia)
- Optimal angle ~17.1° from horizontal (or ~73.5° from straight down in some descriptions). Closer to ground = longer slide.
- Factors: traction, height above ground at airdodge, stick angle. Surfaces like Fourside UFO or Flat Zone oil increase length.
- Ranked lengths (longest to shortest, approximate): Luigi > ICs > Mewtwo > Marth > Yoshi > Roy > Dr. Mario/Mario/G&W > Samus > Ness > Fox > Bowser > Falco > Y.Link... (Liquipedia / community lists)
- Waveland is the same mechanic from higher air (full hop airdodge into ground).
- No input buffer in vanilla Melee; timing is tight (during jumpsquat).

Sources: SmashWiki Wavedashing, Liquipedia Wavedash, Smashpedia, Instructables tutorials, StrategyWiki.

## Stick Arena Map & Tiling System

- All maps built from 50×50 pixel tiles. Min map size 12×9 tiles, max 40×40. Themes: Office HQ, Construction Zone, Underground, Void, Sky Island. (Stick Arena Wiki Maps)
- Map data in .dat files: tile IDs + rotation/mirror/collision codes + spawn positions. Example Brawlers Burrow provided on wiki.
- Tiles designed to freely rotate/mirror on either axis while remaining seamless and uniformly lit. Hand-drawn + 3D Max baked elements. Later sets with transparency + parallax. (Robyn Dubuc portfolio)
- In-game map editor available (Lab Pass). Community HTML5 remakes and map editors exist (e.g. mapeditor.netlify.app with Stick RPG 2 tiles).
- Weapon hitboxes (Kincaid1 unofficial frame analysis) remain the best public melee-range data.

## RoA / RoA2 Movement & Parry

- Original RoA: Universal 5f jumpsquat. Wavedash = jump + airdodge into ground (bufferable). Waveland endlag character-specific 6–12 frames. Parry: 2f startup, active ~3–10, endlag to ~30, +40f stun on opponent (or helpless in air). Projectiles reflect.
- RoA2: 4f jumpsquat. Empty land 4f. Waveland endlag ~8f. Parry active on projectiles frame 3, other hits frame 6. Fastfall on hard down press.
- Distance determined by Waveland Time + Friction stats + airdodge angle.

Sources: Dragdown Wiki, Rivals Academy, Rivals Wiki, Reddit community measurements.

## Stick Figure Animation: Smear, Impact, Blood (Pivot / Stick Nodes)

- Smear frames: 1-frame stretched limbs or multi-pose overlays on fastest attacks for readability of thin sticks. Stick Nodes tutorials show 1–2 frame smears on punches/swings.
- Impact frames: Single-frame color invert, blur, or flash + blood spurt. Community treats impact freeze + blood as core to “hitting” feel.
- Anticipation: 2–4 frames of opposite motion (wind-up, look, crouch) before the attack.
- Blood: Short-lived directional spurts or pours; colorable packs common on StickNodes.com. Essential cultural feedback when silhouettes are minimal.
- Tools: Pivot (classic, inbetweening), Stick Nodes (onion skin, movieclips, effects), StykAnimate (modern Pivot-compatible with IK and impact effects).

Sources: Stick Nodes smear/impact tutorials, community packs on sticknodes.com, Pivot anticipation videos.

## L-Cancel + Hitlag Interaction (Melee)

- Base window: 1–7 frames before landing (L/R/Z). Halves landing lag (floor).
- During hitlag: Inputting L-cancel on any hitlag frame causes it to be “input” on every subsequent hitlag frame as well. This can extend the effective window significantly (up to hitlag frames + 6 after).
- If input before hitlag, the window is consumed during hitlag and may be missed.
- Only regular aerials; no effect on specials or autocancels. G&W nair/bair/uair cannot L-cancel.

Sources: SmashWiki L-canceling, Liquipedia, Kadano videos, community clarification videos (e.g. Setchi).

## Libmelee Data Notes

- characterdata.csv: Friction, Gravity, TerminalVelocity (max fall), MaxWalkSpeed, etc. per character.
- framedata.csv: Per-frame hitbox data, IASA, active windows.
- Five velocity components tracked (self-induced ground/air + attack-induced). Critical for residual momentum after tech.
- Useful for exact validation of any clone’s physics against real Melee.

## Additional Genre Notes

- Slap City: Dash-cancel reduces floorbrake (momentum preserve) instead of pure lag cut.
- Nidhogg: Extreme silhouette priority; later games added detail when pipeline allowed.
- Stick Fight: Ragdoll + heavy blood/impact prioritizes comedy and clear hits.

## Updated Recommendations

- Wavedash: Preserve traction-based length; consider light buffer or RoA-style simultaneous input for mobile.
- Visual: Mandatory 1-frame smear + impact flash/blood on all connects. 2–4f anticipation on attacks.
- Physics validation: Cross-check against libmelee CSVs and I KneeData trajectories.
- Stages: Sparse high-contrast backgrounds; avoid clutter that competes with thin sticks.

---
*Compiled 2026-12-14 using varied keyword searches. Complements 01–06. Sources include SmashWiki, Liquipedia, Dragdown, Stick Arena Wiki, Robyn Dubuc, Stick Nodes community, libmelee docs.*
