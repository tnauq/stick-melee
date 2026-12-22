// The straw dummy of the Home-Run Contest (ROADMAP M3-MODE-04): a body to be hit, not a fighter. It is not in the roster (src/data/fighters.js); index.html looks it up in EXTRA_KITS.
// Weight 100, falls like Stick, has no moves of its own. Look `straw`: a stuffed sack with a painted target on a post.
export const KIT_DUMMY = {
  name: 'Dummy', desc: 'Straw', look: 'straw', weight: 100, power: 0, walk: 2, dash: 3, initialDash: 3, full: -10, short: -7, dj: -8, jumpsquat: 4, airJumps: 0, wallJump: false, gravity: 0.5, maxFall: 9, fastFall: 9, airMax: 3, airAccel: 0.1, line: 3.2, head: 15, slideFriction: 0.94,
  moves: {}, throws: {}, actions: {}, alts: [{}], victory: [],
};
export const EXTRA_KITS = { dummy: KIT_DUMMY };
