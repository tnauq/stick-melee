# Stick Melee

Low-TTK side-view platform fighter mashup:
- **Stick Arena** stick-figure graphics
- **Super Smash Bros. Melee** controls & Battlefield stage layout
- Self-contained HTML5 canvas game
- Fully playable on mobile with on-screen joystick + buttons

## Play

**Live:** [https://tnauq.github.io/stick-melee/](https://tnauq.github.io/stick-melee/) (enable GitHub Pages first — see below)

Or open `index.html` locally in any browser.

### Stages in 3D
Every stage has its own animated 3D scene, written in plain WebGL2 (no library, no image files), and the camera follows the fight. A fighter who leaves the picture shows up in a bubble at the screen's edge.
On the title, **Stage: 3D / Flat** and **Camera: Follow / Fixed** switch both off. The scenery lowers its own resolution, then turns itself off, if frames get slow; browsers without WebGL2 get the flat stage. None of it affects the match.

### Controls (Super Smash Bros. Melee layout)
Tap a button for the **light** version. Hold it for the **heavy** version: on the ground, keep holding to **charge** up to 60 frames (a white or pink orb grows in your hand, and a twinkle means full charge; it auto-fires at full), then release to fire. In the air, the heavy fires as soon as the hold is long enough.

| | Keyboard | Phone |
|---|---|---|
| Move | A/D or ←/→ (double-tap to dash) | Joystick (push past 60% to dash) |
| Jump | W or ↑ (tap = short hop, hold = full hop, again in air = double jump) | Flick the stick up |
| A (normals) | J | A button |
| B (specials) | K or X | B button |
| Shield / dodge (L) | L or Shift | S button |
| Grab (Z) | Z | Shield + A |
| Crouch / fast-fall / drop through platform | S or ↓ | Stick down |
| Restart after a match | R or Enter | Tap the screen |
| Debug pose viewer | P | - |
| Taunt (not in training) | T, or D-pad up on a pad | - |

**A button**

| Direction | Ground, tap | Ground, hold (charge) | Air, tap | Air, hold |
|---|---|---|---|---|
| Neutral | Jab | Forward smash | Neutral-air | Heavy neutral-air |
| Forward | Forward tilt | Forward smash | Forward-air | Heavy forward-air |
| Back | Turn, then forward tilt | Turn, then forward smash | Back-air | Heavy back-air |
| Up | Up tilt | Up smash | Up-air | Heavy up-air |
| Down | Down tilt | Down smash | Down-air | Heavy down-air |
| While dashing | Dash attack | Forward smash | | |

**B button** (on the ground and in the air; hold for heavy, which charges on the ground). B moves glow pink, so they're easy to tell apart from A moves.

| Direction | Move |
|---|---|
| Neutral | Palm burst |
| Side | Lunging strike (can turn you around) |
| Up | Rising uppercut: recovery. Helpless afterwards until you land or grab the ledge. |
| Down | Air: stomp/spike. Ground: shockwave on both sides. |

That is Stick's set. The others have their own: **Brick** a fortress spin (up), **Zip** a dash slash that passes through people (side) and a flip kick that bounces off them (down), **Volt** darts (neutral), a bolt dash (side), a charged launch in 16 directions (up) and a reflecting shine (down), **Blade** a chargeable shield breaker (neutral), a 4-cut combo steered with the stick (side), a rising slash (up) and a counter (down).

Forward tilts and forward smashes can be angled: hold the stick (or C-stick) forward and a little up or down.

**Shield and dodges (L)**
- Hold shield to block. Blocked hits drain shield HP, not your %. The bubble shrinks and fades as it weakens. If it breaks, you're dizzy for 3 seconds.
- Shield + flick left/right = roll (intangible). Shield + flick down = spot dodge. Shield + A = grab. Up out of shield = jump.
- Shield in the air = air dodge. Directional air dodges keep momentum, so air-dodging diagonally into the ground is a **wavedash**. You're helpless afterwards.

**Grabs (Z or shield + A)**
- Grabs beat shields. While holding: A = pummel, direction = forward/back/up/down throw. Down throw is the combo throw.
- When you're grabbed, mash any button or direction to break out sooner.

**Landing, techs, ledge**
- Aerials have landing lag. Press shield within 7 frames before landing to **L-cancel** it (halved, and your character flashes white).
- When you're launched into tumble, press shield within 20 frames before landing to **tech** (hold a direction to tech-roll). Miss it and you're knocked down, then you get up.
- Ledge: you're intangible on your first grab per airtime, and only one player can hang on each ledge. Toward the stage = get up, shield = roll up, A/B = get-up attack, up = ledge jump, away/down = drop.

**Knockback** uses Melee's formula (damage, percent and per-move growth). Forward smash from center KOs at about 90% (75% fully charged), up smash at about 145%. DI with the stick when hit.

**More Melee techniques:** shield drop (shield + down on a floating platform), crouch cancel (crouching takes 2/3 knockback, and weak hits can't lift you), SDI (flick the stick while frozen in a hit to nudge yourself), jab resets (weak hits on a knocked-down player force a getup with no invincibility).

### Fighters
| | Weight | Speed | Power | Look |
|---|---|---|---|---|
| Stick | 100 | Balanced | 1.0x | Round head |
| Volt | 75 (easy to launch) | Fast, falls very fast | 0.92x | Jagged hair, mask, lightning seams |
| Blade | 87 | Medium, long reach | 1.0x (the sword's tip hits much harder) | Sword, cape, circlet |
| Brick | 125 (hard to launch) | Slow, falls fast | 1.12x | Square head, thick lines |
| Zip | 80 (easy to launch) | Fast, floaty | 0.9x | Yellow scarf, thin lines |

### Menus and settings
Title screen: pick your fighter, the CPU's fighter, CPU level (Easy / Normal / Hard), blood on/off, sound on/off. Settings are remembered. Matches start with a 3-2-1 countdown. Pause with Esc or the II button. After a match you get Rematch or Menu.

CPU levels change aggression, shielding, how often it grabs, how often it techs (Easy ~15%, Hard ~90%), whether it misses recoveries (Easy sometimes does), and whether it DIs (Hard).

### Feel
Synthesized sound effects (no audio files), a Smash-style HUD (big % that turns yellow then red, stock icons, shakes on hit), KO blast rays with white flash, screen shake and brief slow motion. Blood sprays in the launch direction and splats onto the platforms where it lands. It stays there until the match resets, and you can turn it off in the menu.


## Tests
`node tests/sim.js` runs the real game logic headless and checks measured behaviour.

## Enable GitHub Pages
1. Go to repo **Settings** → **Pages**
2. Source: **Deploy from a branch**
3. Branch: `main` / `/ (root)`
4. Save — the site will be live at https://tnauq.github.io/stick-melee/ within a minute

Enjoy the sticks.