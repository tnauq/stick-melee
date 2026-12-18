ITEM: M4-DET-02b
CHANGELOG:
- Sim ring, shock and KO-blast effects now emit('fx') instead of pushing to effects (presentation).
- TODO: M4-DET-02b: TODO line passes (section 309).
- Deviation: none
<<<<<<< SEARCH
    emit('sfx', 'tech');
    effects.push({ kind: 'ring', x: p.x, y: p.y + 30, t: 0, dur: 10, color: '#fff', r: 12 });
=======
    emit('sfx', 'tech');
    emit('fx', 'ring', p.x, p.y + 30, { dur: 10, color: '#fff', r: 12 });   // M4-DET-02b: effects come from presentation
>>>>>>> REPLACE
<<<<<<< SEARCH
  effects.push({ kind: 'ring', x: p.x, y: p.y - 20, t: 0, dur: 18, color: '#0ff', r: 20 });
=======
  emit('fx', 'ring', p.x, p.y - 20, { dur: 18, color: '#0ff', r: 20 });   // M4-DET-02b
>>>>>>> REPLACE
<<<<<<< SEARCH
emit('sfx', 'tech'); effects.push({ kind: 'ring', x: p.x, y: p.y + 30, t: 0, dur: 10, color: '#fff', r: 12 });
=======
emit('sfx', 'tech'); emit('fx', 'ring', p.x, p.y + 30, { dur: 10, color: '#fff', r: 12 });
>>>>>>> REPLACE
<<<<<<< SEARCH
      effects.push({ kind: 'ring', x: p.x, y: p.y + 30, t: 0, dur: 10, color: '#fff', r: 12 });
=======
      emit('fx', 'ring', p.x, p.y + 30, { dur: 10, color: '#fff', r: 12 });   // M4-DET-02b
>>>>>>> REPLACE
<<<<<<< SEARCH
if (stomp) effects.push({ kind: 'shock', x: p.x, y: p.y + 40, t: 0, dur: 16, color: SPECIAL_COLOR, r: shockR });
=======
if (stomp) emit('fx', 'shock', p.x, p.y + 40, { dur: 16, color: SPECIAL_COLOR, r: shockR });
>>>>>>> REPLACE
<<<<<<< SEARCH
  effects.push({ kind: 'koblast', x, y, t: 0, dur: 40, color: p.color, ang });
=======
  emit('fx', 'koblast', x, y, { dur: 40, color: p.color, ang });   // M4-DET-02b
>>>>>>> REPLACE
