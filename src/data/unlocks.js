// What play opens up (ROADMAP M3-UNL-01, M2-COS-02, owner decision 8). id = its key in the save file (`open`), kind = 'fighter' (has to be beaten once its condition is met; a win on the Adventure map is that fight), 'hat' or 'stage'
// (open by themselves at the end of a match), hint = how to get it, any = its conditions, one of them is enough: [counter, who, how much], read by unlockValue (src/ui/unlocks.js).
export const UNLOCKS = [
  { id: 'slick', kind: 'fighter', name: 'Slick', hint: 'Beat him on the second page of Adventure', any: [['adv', 'b7', 1]] },
  { id: 'lancer', kind: 'fighter', name: 'Lancer', hint: 'Win "Point taken" on the second page of Adventure', any: [['adv', 'b9', 1]] },
  { id: 'echo', kind: 'fighter', name: 'Echo', hint: 'Somewhere on the map of Adventure+, or after 100 versus matches as Stick', any: [['advp', 'x1', 1], ['played', 'stick', 100]] },
  { id: 'glitch', kind: 'fighter', name: 'Glitch', hint: 'Behind the very last fight of Adventure+, or after the Target Test with 9 fighters', any: [['advp', 'x2', 1], ['done', 'targets', 9]] },
  { id: 'page', kind: 'stage', name: 'The Blank Page', hint: 'Win "Crowded page" in Adventure', any: [['adv', 'c4', 1]] },
  { id: 'mainframe', kind: 'stage', name: 'Mainframe', hint: 'Shut CPU down in Adventure', any: [['adv', 'c6', 1]] },
  { id: 'isles', kind: 'stage', name: 'Floating Isles', hint: 'Win "Adrift" in Adventure', any: [['adv', 'b8', 1]] },
  { id: 'paper', kind: 'hat', name: 'Paper hat', hint: 'Win "The big eraser" in Adventure', any: [['adv', 'a6', 1]] },
  { id: 'party', kind: 'hat', name: 'Party hat', hint: 'Play 5 matches', any: [['played', 'all', 5]] },
  { id: 'propeller', kind: 'hat', name: 'Propeller cap', hint: 'Win 10 matches', any: [['wins', 'all', 10]] },
  { id: 'phones', kind: 'hat', name: 'Headphones', hint: 'Play on 6 different stages', any: [['stages', 'all', 6]] },
  { id: 'cone', kind: 'hat', name: 'Traffic cone', hint: 'Knock out 100 opponents', any: [['kos', 'all', 100]] },
  { id: 'chef', kind: 'hat', name: 'Chef\'s hat', hint: 'Home-Run Contest: 150 m with any fighter', any: [['best', 'homerun', 1500]] },
  { id: 'pot', kind: 'hat', name: 'Cooking pot', hint: 'Solo, 10-Man: beat all ten', any: [['done', 'mm10', 1]] },
  { id: 'halo', kind: 'hat', name: 'Halo', hint: 'Target Test: all ten with 3 fighters', any: [['done', 'targets', 3]] },
  { id: 'top', kind: 'hat', name: 'Top hat', hint: 'Win a tournament yourself', any: [['cups', 'all', 1]] },
  { id: 'pencil', kind: 'hat', name: 'Pencil behind the ear', hint: 'Clear Classic with any fighter', any: [['tour', 'all', 1]] },
  { id: 'goldstar', kind: 'hat', name: 'Gold star', hint: 'Collect 40 stars in Adventure', any: [['stars', 'adv', 40]] },
  { id: 'laurel', kind: 'hat', name: 'Laurel wreath', hint: 'Shut CPU down in Adventure+', any: [['advp', 'c6', 1]] },
  { id: 'crown', kind: 'hat', name: 'Crown', hint: 'Beat the first one who waits for you', any: [['open', 'echo', 1]] },
];
