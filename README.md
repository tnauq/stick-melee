# Stick Melee

Low-TTK side-view platform fighter mashup:
- **Stick Arena** stick-figure graphics
- **Super Smash Bros. Melee** controls & Battlefield stage layout
- Self-contained HTML5 canvas game
- Fully playable on mobile with on-screen joystick + buttons

## Play

**Live:** [https://tnauq.github.io/stick-melee/](https://tnauq.github.io/stick-melee/) (enable GitHub Pages first — see below)

Or open `index.html` locally in any browser.

### Controls (Super Smash Bros. Melee layout)
Tap a button for the **light** version. Hold it for the **heavy** version: on the ground, keep holding to **charge** (a white or pink orb grows in your hand, and a twinkle means full charge), then release to fire. In the air, the heavy fires as soon as the hold is long enough.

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

**Not in yet:** shield drop, crouch cancel, SDI, jab resets, character select.

## Tests
`node tests/sim.js` runs the real game logic headless and checks measured behaviour.

## Enable GitHub Pages
1. Go to repo **Settings** → **Pages**
2. Source: **Deploy from a branch**
3. Branch: `main` / `/ (root)`
4. Save — the site will be live at https://tnauq.github.io/stick-melee/ within a minute

Enjoy the sticks.