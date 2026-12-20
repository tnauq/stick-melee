ITEM: M2-ENG-01e
CHANGELOG:
- Moved HITBOXES table to src/data/hitboxes.js (export const)
- Added import { HITBOXES } from './src/data/hitboxes.js'; under script type=module
- Replaced the table in index.html with a comment
- TODO: M2-ENG-01e: hash after boot includes attached hitboxes; bundled, export const HITBOXES = , imported, not declared in index.html, 600-update CPU match finite
- Deviation: none
FILE: src/data/hitboxes.js
<<<<<<< SEARCH
=======
// Hitboxes: circles anchored to a joint ('hand' = lead hand, 'foot' = near foot, 'body' = p.x, p.y).
// dx is along the facing direction, dy is down. Live only on active frames (see activeHitboxes).
export const HITBOXES = {
  jab:      [{ joint: 'hand', dx: 12, dy: 0, r: 12 }, { joint: 'body', dx: 34, dy: 22, r: 12 }, { joint: 'body', dx: 18, dy: -20, r: 10 }],   // low circle: jab reset on a downed opponent
  jab2:     [{ joint: 'hand', dx: 18, dy: 4, r: 14 }, { joint: 'body', dx: 30, dy: 10, r: 12 }],
  jab3:     [{ joint: 'hand', dx: 20, dy: 0, r: 16 }, { joint: 'body', dx: 34, dy: -4, r: 14 }],
  rapidjab: [{ joint: 'hand', dx: 14, dy: 0, r: 13 }, { joint: 'body', dx: 30, dy: 0, r: 12 }],
  ftilt:    [{ joint: 'hand', dx: 22, dy: 0, r: 14 }, { joint: 'body', dx: 16, dy: -20, r: 12 }],
  utilt:    [{ joint: 'hand', dx: 14, dy: -4, r: 16 }, { joint: 'body', dx: 8, dy: -40, r: 14 }],
  dtilt:    [{ joint: 'foot', dx: 0, dy: -2, r: 10 }],
  nair:     [{ joint: 'body', dx: 0, dy: -5, r: 34 }, { joint: 'body', dx: 20, dy: 0, r: 26 }],
  fair:     [{ joint: 'hand', dx: 20, dy: 0, r: 16 }, { joint: 'body', dx: 16, dy: -20, r: 12 }],
  bair:     [{ joint: 'hand', dx: -14, dy: 0, r: 16 }, { joint: 'body', dx: -16, dy: -20, r: 12 }],
  dair:     [{ joint: 'body', dx: 0, dy: 52, r: 18 }],
  dsmash:   [{ joint: 'body', dx: 40, dy: 22, r: 18 }, { joint: 'body', dx: -40, dy: 22, r: 18 }, { joint: 'body', dx: 0, dy: 22, r: 18 }],
  nspecial: [{ joint: 'hand', dx: 16, dy: 0, r: 16 }, { joint: 'body', dx: 16, dy: -20, r: 12 }],
  sspecial: [{ joint: 'hand', dx: 10, dy: 0, r: 14 }, { joint: 'body', dx: 16, dy: -20, r: 12 }],
  uspecial: [{ joint: 'hand', dx: 0, dy: -4, r: 18 }, { joint: 'body', dx: 0, dy: -10, r: 26 }],
  dspecial: [{ joint: 'body', dx: 0, dy: 30, r: 48 }],
  fsmash:   [{ joint: 'hand', dx: 30, dy: 4, r: 16 }, { joint: 'body', dx: 16, dy: -20, r: 12 }],
  usmash:   [{ joint: 'hand', dx: 0, dy: -6, r: 20 }, { joint: 'body', dx: 0, dy: -50, r: 30 }],
  uair:     [{ joint: 'hand', dx: 0, dy: -4, r: 16 }, { joint: 'body', dx: 0, dy: -55, r: 30 }],
  dashatk:  [{ joint: 'hand', dx: 10, dy: 0, r: 14 }, { joint: 'body', dx: 16, dy: -20, r: 12 }]
};
>>>>>>> REPLACE
FILE: index.html
<<<<<<< SEARCH
<script type="module">
=======
<script type="module">
import { HITBOXES } from './src/data/hitboxes.js';
>>>>>>> REPLACE
<<<<<<< SEARCH
// Hitboxes: circles anchored to a joint ('hand' = lead hand, 'foot' = near foot, 'body' = p.x, p.y).
// dx is along the facing direction, dy is down. Live only on active frames (see activeHitboxes).
const HITBOXES = {
  jab:      [{ joint: 'hand', dx: 12, dy: 0, r: 12 }, { joint: 'body', dx: 34, dy: 22, r: 12 }, { joint: 'body', dx: 18, dy: -20, r: 10 }],   // low circle: jab reset on a downed opponent
  jab2:     [{ joint: 'hand', dx: 18, dy: 4, r: 14 }, { joint: 'body', dx: 30, dy: 10, r: 12 }],
  jab3:     [{ joint: 'hand', dx: 20, dy: 0, r: 16 }, { joint: 'body', dx: 34, dy: -4, r: 14 }],
  rapidjab: [{ joint: 'hand', dx: 14, dy: 0, r: 13 }, { joint: 'body', dx: 30, dy: 0, r: 12 }],
  ftilt:    [{ joint: 'hand', dx: 22, dy: 0, r: 14 }, { joint: 'body', dx: 16, dy: -20, r: 12 }],
  utilt:    [{ joint: 'hand', dx: 14, dy: -4, r: 16 }, { joint: 'body', dx: 8, dy: -40, r: 14 }],
  dtilt:    [{ joint: 'foot', dx: 0, dy: -2, r: 10 }],
  nair:     [{ joint: 'body', dx: 0, dy: -5, r: 34 }, { joint: 'body', dx: 20, dy: 0, r: 26 }],
  fair:     [{ joint: 'hand', dx: 20, dy: 0, r: 16 }, { joint: 'body', dx: 16, dy: -20, r: 12 }],
  bair:     [{ joint: 'hand', dx: -14, dy: 0, r: 16 }, { joint: 'body', dx: -16, dy: -20, r: 12 }],
  dair:     [{ joint: 'body', dx: 0, dy: 52, r: 18 }],
  dsmash:   [{ joint: 'body', dx: 40, dy: 22, r: 18 }, { joint: 'body', dx: -40, dy: 22, r: 18 }, { joint: 'body', dx: 0, dy: 22, r: 18 }],
  nspecial: [{ joint: 'hand', dx: 16, dy: 0, r: 16 }, { joint: 'body', dx: 16, dy: -20, r: 12 }],
  sspecial: [{ joint: 'hand', dx: 10, dy: 0, r: 14 }, { joint: 'body', dx: 16, dy: -20, r: 12 }],
  uspecial: [{ joint: 'hand', dx: 0, dy: -4, r: 18 }, { joint: 'body', dx: 0, dy: -10, r: 26 }],
  dspecial: [{ joint: 'body', dx: 0, dy: 30, r: 48 }],
  fsmash:   [{ joint: 'hand', dx: 30, dy: 4, r: 16 }, { joint: 'body', dx: 16, dy: -20, r: 12 }],
  usmash:   [{ joint: 'hand', dx: 0, dy: -6, r: 20 }, { joint: 'body', dx: 0, dy: -50, r: 30 }],
  uair:     [{ joint: 'hand', dx: 0, dy: -4, r: 16 }, { joint: 'body', dx: 0, dy: -55, r: 30 }],
  dashatk:  [{ joint: 'hand', dx: 10, dy: 0, r: 14 }, { joint: 'body', dx: 16, dy: -20, r: 12 }]
};
=======
// M2-ENG-01e: the hitbox data (HITBOXES) lives in src/data/hitboxes.js
>>>>>>> REPLACE
