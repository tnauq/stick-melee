# Stick Melee

Low-TTK side-view platform fighter mashup:
- **Stick Arena** stick-figure graphics
- **Super Smash Bros. Melee** controls & Battlefield stage layout
- Self-contained HTML5 canvas game
- Fully playable on mobile with on-screen joystick + buttons

## Play

**Live:** [https://tnauq.github.io/stick-melee/](https://tnauq.github.io/stick-melee/) (enable GitHub Pages first — see below)

Or open `index.html` locally in any browser.

### Controls
**Mobile:** On-screen joystick + J (jump) / A (attack) / B (special) / S (shield)

**Keyboard:**
- Move / direction: WASD or Arrow keys (Up + attack = up-tilt / up-air)
- Jump: Space (tap = short hop, hold = full hop, press again in the air = double jump)
- Attack: J or Z
- Special: K or X (grounded + direction = smash)
- Shield: L or Shift
- Restart after a match: R or Enter (tap the screen on mobile)
- Debug pose viewer: P cycles P1 through every arm pose with joints shown

## Tests
`node tests/sim.js` runs the real game logic headless and checks measured behaviour.

## Enable GitHub Pages
1. Go to repo **Settings** → **Pages**
2. Source: **Deploy from a branch**
3. Branch: `main` / `/ (root)`
4. Save — the site will be live at https://tnauq.github.io/stick-melee/ within a minute

Enjoy the sticks.