// What the announcer shouts at a knock-out (owner's sound notes, 2026-12-22): Halo counts how many, Quake names how it was done. The words are placeholders; this is the place to change them.
export const CALL_GAP = 360;   // updates in which the next KO still belongs to the same run (6 s; Halo allows about 4, but here a fresh opponent has to come back first; estimate)
export const RUN_CALLS = ['', '', 'Double KO', 'Triple KO', 'Sticktacular', 'Stickastrophe', 'Mount Stickmore'];   // by the number of KOs in the run
export const FEATS = { spiked: 'Spiked', erased: 'Erased', sketchy: 'Sketchy' };   // sent straight down past the stage; a stock that never landed a hit; done while standing at SKETCHY percent or more
export const SKETCHY = 150;
// n = KOs in the running run, facts = { down, clean, hp }: what is called, or '' (a run counts more than a feat)
export function callFor(n, facts) { return RUN_CALLS[n] || (n > 1 ? '' : facts.down ? FEATS.spiked : facts.clean ? FEATS.erased : facts.hp >= SKETCHY ? FEATS.sketchy : ''); }
