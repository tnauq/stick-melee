// What play opens up (ROADMAP M3-UNL-01, M2-COS-02, owner decision 8). id = its key in the save file (`open`), kind = 'fighter' (has to be beaten once its condition is met) or 'hat'
// (opens by itself at the end of a match), hint = how to get it, any = its conditions, one of them is enough: [counter, who, how much], read by unlockValue (src/ui/unlocks.js).
export const UNLOCKS = [
  { id: 'echo', kind: 'fighter', name: 'Echo', hint: 'Play 20 versus matches as Stick, or clear Classic with him', any: [['played', 'stick', 20], ['tour', 'stick', 1]] },
  { id: 'party', kind: 'hat', name: 'Party hat', hint: 'Play 5 matches', any: [['played', 'all', 5]] },
  { id: 'propeller', kind: 'hat', name: 'Propeller cap', hint: 'Win 10 matches', any: [['wins', 'all', 10]] },
  { id: 'phones', kind: 'hat', name: 'Headphones', hint: 'Play on 6 different stages', any: [['stages', 'all', 6]] },
  { id: 'cone', kind: 'hat', name: 'Traffic cone', hint: 'Knock out 100 opponents', any: [['kos', 'all', 100]] },
  { id: 'chef', kind: 'hat', name: 'Chef\'s hat', hint: 'Home-Run Contest: 150 m with any fighter', any: [['best', 'homerun', 1500]] },
  { id: 'pot', kind: 'hat', name: 'Cooking pot', hint: 'Solo, 10-Man: beat all ten', any: [['done', 'mm10', 1]] },
  { id: 'halo', kind: 'hat', name: 'Halo', hint: 'Target Test: all ten with 3 fighters', any: [['done', 'targets', 3]] },
  { id: 'top', kind: 'hat', name: 'Top hat', hint: 'Win a tournament yourself', any: [['cups', 'all', 1]] },
  { id: 'pencil', kind: 'hat', name: 'Pencil behind the ear', hint: 'Clear Classic with any fighter', any: [['tour', 'all', 1]] },
  { id: 'crown', kind: 'hat', name: 'Crown', hint: 'Beat the first one who waits for you', any: [['open', 'echo', 1]] },
];
