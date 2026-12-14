# 09 - Deeper & Wider Research Sources

Additional concrete data from varied keyword searches. Focus on shield mechanics, Stick Arena weapon hitboxes, tech windows, and broader platform fighter comparisons.

## Melee Shield Mechanics (Precise)

**Shield HP:** 60 raw. Damage multiplier 0.7× → effective ~85.71 HP when fully dense.  
**Depletion:** 0.28 HP/frame (16.8/s) when fully dense. Regeneration 0.07 HP/frame.  
**Shieldstun formula (Melee, SmashWiki):**  
\[
\lfloor 200/201 \times ((d \times (a + 0.3)) \times 1.5 + 2) \rfloor
\]
- \( d \): base (staled) damage rounded down.  
- \( a \) depends on analog shield density (lighter shield = more stun). Full shield ≈ \( d \times 0.45 + 2 \); lightest ≈ \( d \times 1.4 + 2 \).  
Community simplified form often used: \( \lfloor (4.45 + d)/2.235 \rfloor \).

**Powershield:**
- Physical attacks: 4-frame window (first frames of raising shield). Grants powershield cancel (can act sooner; shield drop animation skipped).
- Projectiles: 2-frame window. Reflects (halves damage), no shieldstun, ownership transfer.
Source: SmashWiki Perfect shield / Power shield, community guides.

## Stick Arena Weapon Hitboxes (Kincaid1 Chart)

Frame-analyzed community data (not official code, but widely referenced):

| Weapon | Kills (hits) | Range | Length (Hb) | Width (Hb) | Notes |
|--------|--------------|-------|-------------|------------|-------|
| Fist | 12 | 0.75 | 0.75 | 1.25 | Close, wide |
| Katana | 7 | 1.75 | 2.50 | 4.00 | Fast wide arc |
| Bat | 4 | 1.50 | 2.75 | 3.00 | |
| Sledge/Hammer | 1 | 2.00 | 1.75 | 0.75 | Instant kill, slow |
| Glock | 5 | 10.75 | 9.75 | 0.50 | Ranged |
| Shotgun | 3 | 6.75 | 5.50 | 4.25 | Wide spread |
| AK-47 | 6 | 10.50 | 9.75 | 1.50 | |
| Laser Sword | 6 | 2.50 | 2.50 | 4.00 | |
| Chainsaw | 3 | 2.00 | 1.75 | 0.75 | |

Source: https://stickarena.fandom.com/wiki/Weapon_Hitbox_Chart  
Official wiki also lists per-weapon damage (e.g. Fist 5, Katana 8, Bat 19, Sledge 80, Glock 13, Shotgun 20). Blood/particle animations are explicit in code for impacts.

## Melee Tech Windows

- Tech window: 20 frames before surface contact (L/R digital press).
- 40-frame lockout after a tech attempt/press.
- Hitlag interaction: press during hitlag counts for remaining frames (similar to L-cancel spam).
- Tech in place: ~26 frames total, vulnerable at end (usually 6f).
- Tech rolls: ~40 frames.
Source: SmashWiki Tech / Amsah tech, community tech-chase guides.

## Broader Genre Notes

**Brawlhalla:**
- Gravity cancel: cancel aerial spot-dodge into grounded moves within ~16–18 frames.
- Limited aerial jumps/recoveries (total 3 before touching ground/wall).
- No traditional shield; dodge-focused.

**Slap City (recap for wider context):**
- Dash-cancel: ≤20f before aerial land → floorbrake 100→20 (momentum preserve, no lag cut).
- Clutch button multi-use (dash force, momentum reverse, moonwalk extend, fastfall suppress).

## Additional References

- libmelee / pfirsich/meleeFrameDataExtractor for exact hitbox JSON dumps.
- I KneeData for trajectory validation.
- Stick Arena Maps wiki: 50×50 tiles, 12×9 to 40×40 maps, free rotation/mirroring, themes (Office, Construction, Void, Sky Island).
- Robyn Dubuc portfolio remains primary art-direction source for high-contrast minimal tiling.

**Implementation implications for Stick Melee:**
- Shieldstun should use a simplified Melee-like floor((d+4.45)/2.235) or full analog form if light shield is supported.
- Powershield 4f (physical) / 2f (projectiles) for depth.
- Weapon hitbox data can inform visual feedback and balance (wide arcs for katana/bat, narrow for fists).
- Tech 20f window + lockout for defensive depth.
- Visuals: continue prioritizing impact freezes, directional blood, and smear frames over smooth in-betweens on fast attacks.

---
*Deeper & wider pass 2026-12-14. Sources: SmashWiki Shieldstun/Power shield/Tech, Stick Arena Weapon Hitbox Chart (Kincaid1), Brawlhalla wiki, Slap City wiki.*
