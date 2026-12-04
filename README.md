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
Tap a button for the **light** version of a move. Hold it for about 0.13 s (8 frames) for the **heavy** version.

| | Keyboard | Phone |
|---|---|---|
| Move | A/D or ←/→ (double-tap to dash) | Joystick (push past 60% to dash) |
| Jump | W or ↑ (tap = short hop, hold = full hop, again in air = double jump) | Flick the stick up |
| A (normals) | J or Z | A button |
| B (specials) | K or X | B button |
| Shield | L or Shift | S button |
| Crouch / fast-fall / drop through platform | S or ↓ | Stick down |
| Restart after a match | R or Enter | Tap the screen |
| Debug pose viewer | P | - |

**A button**

| Direction | Ground, tap | Ground, hold | Air, tap | Air, hold |
|---|---|---|---|---|
| Neutral | Jab | Forward smash | Neutral-air | Heavy neutral-air |
| Forward | Forward tilt | Forward smash | Forward-air | Heavy forward-air |
| Back | (turns around) Forward tilt | Forward smash (turns around) | Back-air | Heavy back-air |
| Up | Up tilt | Up smash | Up-air | Heavy up-air |
| Down | Down tilt | Down smash | Down-air | Heavy down-air |
| While dashing | Dash attack | Forward smash | | |

**B button** (same on the ground and in the air; hold for the heavy version)

| Direction | Move |
|---|---|
| Neutral | Palm strike |
| Side | Lunging strike (can turn you around) |
| Up | Rising uppercut: your recovery move. You can't act again until you land or grab the ledge. |
| Down | Air: stomp straight down (spikes). Ground: shockwave on both sides. |

**Melee-style details**
- Up + A or Up + B pressed together on the ground cancels the jump into up-tilt, up-smash or up-B.
- In the air, pressing A or B within 3 frames of an up-jump cancels the double jump, so tap-jump up-air doesn't waste it.
- On the phone stick, a gentle tilt up (35-60%) is "up" for attacks without jumping.
- Holding down while falling fast-falls. You can't turn around in the air. Attacks commit until they finish. No attacking out of shield.
- Not in yet: grab (Melee Z / shield + A), throws, ledge get-up options, L-cancel.

## Tests
`node tests/sim.js` runs the real game logic headless and checks measured behaviour.

## Enable GitHub Pages
1. Go to repo **Settings** → **Pages**
2. Source: **Deploy from a branch**
3. Branch: `main` / `/ (root)`
4. Save — the site will be live at https://tnauq.github.io/stick-melee/ within a minute

Enjoy the sticks.