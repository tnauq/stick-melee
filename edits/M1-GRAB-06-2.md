ITEM: M1-GRAB-06
CHANGELOG:
- Add struggleT = 6 on mash press in actionInput grabbed branch, countdown next to diShowT in simStep, init struggleT: 0 on both player literals, add (fxRandom()-0.5)*4 to shakeX in drawStick when struggleT > 0.
- TODO: M1-GRAB-06: passes (offset > 0.5 within 6 frames of each of 2 presses, < 0.01 later)
- Deviation: none
<<<<<<< SEARCH
  if (a.type === 'grabbed') {
    const h = players[a.by];
    if (h.grabInfo && (inp.attackPressed || inp.specialPressed || inp.jumpPressed || inp.sideEdge || inp.shieldPressed || inp.downEdge)) h.grabInfo.timer -= 6;
  }
=======
  if (a.type === 'grabbed') {
    const h = players[a.by];
    if (h.grabInfo && (inp.attackPressed || inp.specialPressed || inp.jumpPressed || inp.sideEdge || inp.shieldPressed || inp.downEdge)) { h.grabInfo.timer -= 6; p.struggleT = 6; }
  }
>>>>>>> REPLACE
<<<<<<< SEARCH
  players.forEach(p => { if (p.diShowT > 0) p.diShowT--; });
=======
  players.forEach(p => { if (p.diShowT > 0) p.diShowT--; if (p.struggleT > 0) p.struggleT--; });
>>>>>>> REPLACE
<<<<<<< SEARCH
const shakeX = p.pending && p.pending.charging ? (fxRandom() - 0.5) * 2.5 * Math.min(1, p.pending.c / CHARGE_MAX) : 0;
=======
const shakeX = (p.pending && p.pending.charging ? (fxRandom() - 0.5) * 2.5 * Math.min(1, p.pending.c / CHARGE_MAX) : 0) + (p.struggleT > 0 ? (fxRandom() - 0.5) * 4 : 0);
>>>>>>> REPLACE
<<<<<<< SEARCH
pivotT: 0, state: 'idle' },
=======
pivotT: 0, state: 'idle', struggleT: 0 },
>>>>>>> REPLACE
<<<<<<< SEARCH
pivotT: 0, state: 'idle' }
];
=======
pivotT: 0, state: 'idle', struggleT: 0 }
];
>>>>>>> REPLACE
