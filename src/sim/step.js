// Stick Melee simStep (pure-module, deepened M2-ENG-01)
import { updatePlayer } from './update.js';
import { deriveState } from './core.js';
import { applyDI, applyASDI } from './hit.js';

export function simStep(players, inputs, blast, frame) {
  // Match flow basics
  if (frame === undefined) frame = 0;
  // Simplified: full inline has countdown, slowmo, etc. - core player loop deepened
  players.forEach(p => {
    deriveState(p);
    const inp = inputs[p.id] || inputs[0] || {};
    // Hitstop: last frame apply deferred DI/ASDI
    if (p.hitstop > 0) {
      if (p.hitstop === 1) {
        if (p.diPending) { applyDI(p); p.diPending = false; }
        if (p.asdiPending) { applyASDI(p); p.asdiPending = false; }
      }
      p.hitstop--;
      return; // freeze during hitstop
    }
    // Ledge stub
    if (p.ledge) {
      p.vx = 0;
      p.vy = 0;
      p.ledgeT = (p.ledgeT || 0) + 1;
      // ledgeOptions to be filled
      return;
    }
    updatePlayer(p, inp, blast);
  });
  // Full hit resolution, remaining match flow continue
  return { players, frame: frame + 1 };
}
