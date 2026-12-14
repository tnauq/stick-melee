# 08 - Additional Sources from Varied Keywords

Fresh sources obtained with different search terms (ECB, blood/impact, SDI units, Slap City floorbrake, blast zones exact, Stick Arena weapon hitboxes).

## Exact Blast Zones (libmelee stages.py)
Source: https://github.com/altf4/libmelee/blob/master/melee/stages.py (data from Magus420 / Smashboards)

| Stage | Left | Right | Top | Bottom |
|-------|------|-------|-----|--------|
| Battlefield | -224 | 224 | 200 | -108.8 |
| Final Destination | -246 | 246 | 188 | -140 |
| Dream Land | -255 | 255 | 250 | -123 |
| Fountain of Dreams | -198.75 | 198.75 | 202.5 | -146.25 |
| Pokémon Stadium | -230 | 230 | 180 | -111 |
| Yoshi's Story | -175.7 | 173.6 | 168 | -91 |

Edge hang X (approx): Battlefield 71.3, Final Destination 88.5.

## SDI Exact Units (SmashWiki)
Source: https://www.ssbwiki.com/Smash_directional_influence

- Melee SDI pulse: **6 units** per successful input.
- ASDI: **3 units** (applied after last hitlag frame or on hold).
- Shield SDI: **0.66×** regular SDI distance, horizontal only.
- Inputs accepted starting frame 2 of hitlag. Repeated taps or quarter-circle motions generate multiple pulses. Grounded characters cannot SDI straight upward on attacks that do not launch them off the ground.

## Slap City Dash Cancel (slapcity.wiki.gg/Mechanics)
- Input: defend or clutch button up to **20 frames** before aerial landing.
- Effect: reduces floorbrake from **100 → 20** for the duration of the landing animation (preserves horizontal momentum).
- Does **not** reduce landing lag.
- Clutch button also used for: reverse momentum on certain specials/air strongs, extend moonwalk, force dash instead of walk, suppress fastfall, light shield.
- Jumpsquat: 5 frames. Wavedash/waveland landing lag: 10 frames.

## Stick Arena Weapon Hitboxes (Community Frame Analysis)
Source: Stick Arena Wiki “Weapon Hitbox Chart” by Kincaid1 (analyzed from animation frames; unofficial).

| Weapon | Range | Length (Hb) | Width (Hb) | Notes |
|--------|-------|-------------|------------|-------|
| Fist | 0.75 | 0.75 | 1.25 | Close, relatively wide |
| Katana | 1.75 | 2.50 | 4.00 | Fast, wide arc |
| Bat | 1.50 | 2.75 | 3.00 | |
| Hammer / Sledge | 2.00 | 1.75 | 0.75 | Instant kill (official code damage 80) |
| Glock | 10.75 | 9.75 | 0.50 | Ranged, narrow |
| Shotgun | 6.75 | 5.50 | 4.25 | Wide spread |
| Chaingun | 9.75 | 8.50 | 0.50 | |
| Railgun | 9.50 | 8.75 | 0.50 | |

Official game code references (from wiki and SWF extracts): bloodAnim, particleAnim, bloodVariations, particleAnimLow, deathRotation. Blood and impact particles are explicit per-weapon assets.

## Other Notes
- Stick Arena maps use 50×50 tiles, .dat files with tile IDs + spawns (min 12×9, max 40×40).
- Blood and impact effects are core to the aesthetic (explicit in both original Flash code and community Pivot fights).

---
*Compiled 2026-12-14 from varied keyword searches (blast zones, SDI units, Slap City floorbrake, Stick Arena weapon hitboxes, blood/particle).*
