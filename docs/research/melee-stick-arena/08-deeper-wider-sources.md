# 08 - Deeper & Wider Sources (Blast Zones, ECB, Wavedash Ranks, Stick Arena FX, RoA Stats, Pivot Principles)

## Exact Melee Blast Zones (libmelee stages.py / Magus420)

| Stage | Left | Right | Top | Bottom |
|-------|------|-------|-----|--------|
| Battlefield | -224 | 224 | 200 | -108.8 |
| Final Destination | -246 | 246 | 188 | -140 |
| Dream Land | -255 | 255 | 250 | -123 |
| Fountain of Dreams | -198.75 | 198.75 | 202.5 | -146.25 |
| Pokémon Stadium | -230 | 230 | 180 | -111 |
| Yoshi's Story | -175.7 | 173.6 | 168 | -91 |

Dream Land has the largest overall; Yoshi's Story is tighter. Side KO thresholds differ significantly by stage.

## Environment Collision Box (ECB)

- Diamond defined by 4 points: top, bottom, left, right (offsets from character center).
- Updates every frame to roughly match current pose/model.
- Used only for stage/platform/ledge collision (not hit detection — hurtboxes are separate).
- Previous-frame ECB is compared to current to detect landing (ECB was above surface last frame, intersects now).
- Manipulation examples: smaller ECB on certain ledge grabs allows earlier ledgedash; No Impact Land when ECB already intersects platform on aerial frame.
- Walls push horizontally, floors/ceilings vertically.

Sources: Schmoo platform tech video, libmelee GameState ECB docs, Reddit technical explanations, doldecomp references.

## Full Wavedash Length Ranking (Melee, longest → shortest)

1. Luigi  
2. Ice Climbers  
3. Mewtwo  
4. Marth  
5. Yoshi  
6. Dr. Mario / Mario / Mr. Game & Watch / Samus (tied group)  
7. Roy  
8. Ness  
9. Bowser  
10. Fox  
11. Falco  
12. Ganondorf  
13. Young Link  
14. Donkey Kong / Sheik  
15. Pikachu / Kirby / Captain Falcon  
16. Jigglypuff  
17. Pichu  
18. Link  
19. Peach / Zelda  

Optimal angle ≈ 17.1° from horizontal. Length inverse to traction; closer to ground at airdodge = longer.

## Stick Arena Visual Feedback & Customization

- Blood is core: short-lived directional spurts on hit, death animations with blood. Official code references bloodAnim / particleAnim / bloodVariations per weapon.
- Spinners: dual-colored spinning accessories (Lab Pass exclusives). Pets and head customizations also available.
- Character color + spinner is the primary visual identity break on pure black sticks.
- High-contrast sparse maps so the stick + blood remains readable.
- Community stick-figure animations (Pivot-style) heavily use blood + impact freezes for the same reason.

## Rivals of Aether 2 Attribute Examples (Dragdown / community)

| Character | Gravity | Max Fall | Air Speed (approx) |
|-----------|---------|----------|--------------------|
| Zetterburn | 1.4 | 28 | 13 |
| Kragg | 1.7 | 28.8 | 11.33 |
| Maypul | 1.55 | 28.3 | high |
| Clairen | 1.3 | 28.35 | 11.35 |
| Wrastor | 0.85 | 22.6 | high |

Universal 4f jumpsquat. Waveland endlag character-specific (~6–12). Parry active early.

## Pivot / Stick Nodes Fight Animation Principles (deeper)

- **Anticipation** (2–6f): opposite motion or “look” before the strike so thin limbs telegraph.
- **Impact freeze**: single frame of held pose + color invert / flash / blood. Makes the hit “land.”
- **Smear**: 1-frame stretched limb or overlapping poses on the fastest frames only.
- **Follow-through / overlapping action**: limbs continue after the main action so motion doesn’t reset instantly.
- **Squash & stretch**: limited exaggeration on sticks (head scale or limb length on impact).
- **Constant keys** preferred over heavy smoothing for snappy combat.
- Onion skin + 1–2 frame smears are standard in competitive stick-fight animations.

## Additional Notes

- Melee tracks 5 velocity components (self-induced ground/air X/Y + attack-induced). Residual attack velocity persists after tech.
- Crouch cancel: ~0.6667× knockback + reduced hitlag on victim.
- Sakurai angle (361): grounded often resolves near 0° or 44° depending on KB threshold; aerial ~45°.

## Recommendations for Stick Melee

- Use exact blast zone numbers from the table above for stage fidelity.
- Implement simple diamond ECB (or capsule) that updates with pose for platforms/ledges.
- Preserve traction-based wavedash; rank or scale lengths roughly to the table.
- Mandatory impact freeze (1f) + blood particle + 1-frame smear on every connect.
- Expose per-fighter gravity/fall/traction so characters can feel distinct.

---
*Compiled 2026-12-14. Deeper and wider pass. Sources: libmelee stages.py, SmashWiki/Liquipedia wavedash, Schmoo ECB video, Stick Arena Wiki + XGen, Dragdown RoA2 stats, Pivot/Stick Nodes community tutorials.*
