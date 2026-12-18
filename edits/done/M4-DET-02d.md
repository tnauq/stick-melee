ITEM: M4-DET-02d
CHANGELOG:
- Moved aging of particles, effects and shake out of simStep into presentEvents, triggered by an 'age' event emitted at the end of simStep.
- With PRESENT.on false, presentation state no longer ages in the sim.
- TODO: M4-DET-02d: off: t 0, x 0, shake 9 after 5 updates; on: t 5, x 5, shake 4; paused: nothing ages; 10 slow-motion updates age 5 times; simStep no longer modifies particles/effects/shake. Sections 308/309/310 pass.
- Deviation: none
<<<<<<< SEARCH
  particles = particles.filter(pt => {
    pt.x += pt.vx;
    pt.y += pt.vy;
    pt.life--;
    return pt.life > 0;
  });
  effects = effects.filter(e => ++e.t < e.dur);
  if (shake > 0) shake--;
=======
  emit('age');   // M4-DET-02d: one full sim update ran; presentEvents ages particles, effects and shake
>>>>>>> REPLACE
<<<<<<< SEARCH
  if (!PRESENT.on) return;
=======
  if (!PRESENT.on) return;
  if (ev.some(e => e[0] === 'age')) { particles = particles.filter(pt => { pt.x += pt.vx; pt.y += pt.vy; return --pt.life > 0; }); effects = effects.filter(e => ++e.t < e.dur); if (shake > 0) shake--; }   // M4-DET-02d: presentation ages its own lists once per full sim update, before this update's new events
>>>>>>> REPLACE
