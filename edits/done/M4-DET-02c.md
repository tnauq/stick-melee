ITEM: M4-DET-02c
CHANGELOG:
- specials' ring / streak / shock / vstreak effects go through emit('fx')
- TODO: M4-DET-02c:
- Deviation: none
<<<<<<< SEARCH
effects.push({ kind: 'ring', x: p.hand.x, y: p.hand.y, t: 0, dur: 14, color: SPECIAL_COLOR, r: p.heavy ? 55 : 40 });
=======
emit('fx', 'ring', p.hand.x, p.hand.y, { dur: 14, color: SPECIAL_COLOR, r: p.heavy ? 55 : 40 });
>>>>>>> REPLACE
<<<<<<< SEARCH
effects.push({ kind: 'streak', x: p.x, y: p.y - 25, t: 0, dur: 8, color: SPECIAL_COLOR, dir: p.facing });
=======
emit('fx', 'streak', p.x, p.y - 25, { dur: 8, color: SPECIAL_COLOR, dir: p.facing });
>>>>>>> REPLACE
<<<<<<< SEARCH
effects.push({ kind: 'shock', x: p.x, y: p.y + 40, t: 0, dur: 16, color: SPECIAL_COLOR, r: atk.shockR || 70 });
=======
emit('fx', 'shock', p.x, p.y + 40, { dur: 16, color: SPECIAL_COLOR, r: atk.shockR || 70 });
>>>>>>> REPLACE
<<<<<<< SEARCH
effects.push({ kind: 'vstreak', x: p.x, y: p.y - 40, t: 0, dur: 6, color: SPECIAL_COLOR });
=======
emit('fx', 'vstreak', p.x, p.y - 40, { dur: 6, color: SPECIAL_COLOR });
>>>>>>> REPLACE
