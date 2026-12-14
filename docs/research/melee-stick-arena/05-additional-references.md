# 05 — Additional Research References

Expanded citations and concrete numbers beyond the original four tracks. All values are from public community sources (SmashWiki, SuperCombo, FightCore, etc.) unless marked estimate.

## Track 1 — Melee Physics & Frame Data (Lucas)

### Jumpsquat (SmashWiki / SuperCombo)
| Frames | Characters (examples) |
|--------|-----------------------|
| 3 | Fox, Sheik, Pikachu, Samus, Ice Climbers |
| 4 | Marth, Captain Falcon, Mario, Luigi, Young Link, Dr. Mario |
| 5 | Falco, DK, Peach |
| 6 | Link, Ganondorf |
| 8 | Bowser |

Short-hop window: release jump before the last frame of jumpsquat. Our Stick target remains universal 4f for accessibility.

### Gravity / Fall Speed (SuperCombo Attributes page, units/frame² and units/frame)
- Fox: gravity 0.23, fall 2.8, fast-fall 3.4, weight 75
- Falco: gravity 0.17, fall 3.1, fast-fall 3.5, weight 80
- Marth: gravity 0.085, fall 2.2, fast-fall 2.5, weight 87
- Captain Falcon: gravity 0.13, fall 2.9, fast-fall 3.5, weight 104

### Wavedash
Length is inversely proportional to traction (Luigi longest, Peach shortest). Optimal angle approximately 17° from horizontal. Sources: SmashWiki Wavedashing page, community spreadsheets, Liquipedia.

### Tools & Extractors
- pfirsich/meleeFrameDataExtractor + melee-framedata.theshoemaker.de — full hitbox JSON from DAT files
- FightCore (fightcore.gg) — modern frame data with GIFs
- I KneeData (ikneedata.com) — trajectory calculator (SDI/ASDI/DI, smash charge, etc.)
- SuperCombo wiki attributes page
- libmelee FrameData module
- meleedb SQL extracts (community)

Hitlag formula confirmed: floor(dmg/3 + 3), electric ×1.5, crouch-cancel ×2/3, practical cap ~14–20.

## Track 2 — Stick Arena Visual Identity (Harper)

### Primary Sources
- Jayisgames review (2005): "character animations are smooth and believable", polished stick graphics, well-produced cutscenes. https://jayisgames.com/review/stick-arena.php
- GameFAQs guide by ToiletPro: weapon timings (sword ~0.44 s, shotgun ~1.33 s, hammer ~2.16 s), pure black sticks with colored selection circles. https://gamefaqs.gamespot.com/webonly/936396-stick-arena/faqs/51173
- Robyn Dubuc (XGen art direction): 50×50 pixel tiling system designed to rotate/mirror freely, hand-drawn + baked 3D tiles, later parallax. http://www.robyndubuc.com/stick-arena
- XGen Studios / Steam page: retro graphics, intense multiplayer deathmatch. http://www.xgenstudios.com/stick-arena/
- XGen Studios Fandom wiki: bird’s-eye black stick figures, weapons, ranks.

### Related Stick-Figure Animation References
- Alan Becker — 12 Principles of Animation series (especially Anticipation, Arcs/smear on fast motion, Squash & Stretch on impacts). YouTube: AlanBeckerTutorials
- Pivot Animator stick arena fights (community, e.g. Stick Figure Pivot Arena Fight series)
- Stick Fight: The Game, Nidhogg, Newgrounds stick brawlers — same high-contrast black sticks + blood culture
- YouTube gameplay archives: XGen HQ 2025, Stick Arena Dimensions, The Stick Arena 2/3

### Reinforced Visual Rules
- Uniform thin black lines (target 2.5–3.5 px at 720p)
- Pure silhouettes, circular heads
- Mandatory 2–4 f anticipation pull-back + 1-frame smear on fast attacks
- Blood/impact flash mandatory on every solid connect (cultural core)
- High-contrast sparse stages so sticks remain readable at Melee speeds

## Track 3 — Genre Benchmarks (Benjamin)

- Rivals of Aether: universal jumpsquat + lenient wavedash input, silhouette + color breaks for readability
- Slap City: dash-cancel as alternative to pure L-cancel lag cut
- Stick Fight / Nidhogg / One Finger Death Punch: extreme minimalism + clear telegraphing wins

## Summary

These references expand the original four tracks without replacing them. Use for validation of physics numbers, visual rules, and future implementation decisions.

---
*Expanded 2026-12-14 by the research team.*
