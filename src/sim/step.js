// Stick Melee simStep (pure-module migration)
import { updatePlayer } from './update.js';
import { deriveState } from './core.js';

export function simStep(players, inputs, blast, frame) {
  players.forEach(p => {
    deriveState(p);
    updatePlayer(p, inputs[p.id] || {}, blast);
  });
  // Full hit resolution, ledge, match flow continue to be extracted
  return { players, frame: frame + 1 };
}
