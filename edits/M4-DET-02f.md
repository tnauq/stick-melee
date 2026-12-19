ITEM: M4-DET-02f
CHANGELOG:
- Moved HUD percent roll-up, HUD shake countdown and blood update from simStep to presentEvents (presentation only)
- applyHit and pummel now emit hudshake instead of writing hudShake
- TODO: M4-DET-02f: off: no hudShake, no hpShown, the drop stays; on: hudShake 10, hpShown rolls to the percent, the drop falls; the three functions clean; fuzz on = off
- Deviation: none
<<<<<<< SEARCH
  players.forEach(q => { const s0 = q.hpShown || 0; if (q.hp <= s0) { q.hpShown = q.hp; q.hpTarget = q.hp; } else { if (q.hpTarget !== q.hp) { q.hpRoll = (q.hp - s0) / 6; q.hpTarget = q.hp; } q.hpShown = Math.min(q.hp, s0 + q.hpRoll); } });
=======
  emit('hud');   // M4-DET-02f: presentEvents rolls the HUD percent up
>>>>>>> REPLACE
<<<<<<< SEARCH
  updateBlood();
  players.forEach(q => { if (q.hudShake > 0) q.hudShake--; });
=======
  // M4-DET-02f: blood and the HUD shake are stepped in presentEvents' aging
>>>>>>> REPLACE
<<<<<<< SEARCH
  victim.hudShake = 10;
=======
  emit('hudshake', victim.id, 10);   // M4-DET-02f
>>>>>>> REPLACE
<<<<<<< SEARCH
      if (a.type === 'pummel' && a.t === 6) { const hp0 = v.hp; v.hp = Math.min(999, v.hp + PUMMEL_DMG); creditHit(p, v, v.hp - hp0); pushStale(p, 'pummel'); v.hitstop = hitlagFrames(PUMMEL_DMG); p.hitstop = hitlagFrames(PUMMEL_DMG); v.hudShake = 6; emit('particles', v.x, v.y - 30, 4, p.facing); emit('blood', v.x, v.y - 30, 3, p.facing, -0.5, 2); emit('sfx', 'hit', PUMMEL_DMG, false); }
=======
      if (a.type === 'pummel' && a.t === 6) { const hp0 = v.hp; v.hp = Math.min(999, v.hp + PUMMEL_DMG); creditHit(p, v, v.hp - hp0); pushStale(p, 'pummel'); v.hitstop = hitlagFrames(PUMMEL_DMG); p.hitstop = hitlagFrames(PUMMEL_DMG); emit('hudshake', v.id, 6); emit('particles', v.x, v.y - 30, 4, p.facing); emit('blood', v.x, v.y - 30, 3, p.facing, -0.5, 2); emit('sfx', 'hit', PUMMEL_DMG, false); }
>>>>>>> REPLACE
<<<<<<< SEARCH
  if (ev.some(e => e[0] === 'age')) { particles = particles.filter(pt => { pt.x += pt.vx; pt.y += pt.vy; return --pt.life > 0; }); effects = effects.filter(e => ++e.t < e.dur); if (shake > 0) shake--; if (screenFlash > 0) screenFlash--; if (impactT > 0) impactT--; }   // M4-DET-02d: presentation ages its own lists once per full sim update, before this update's new events
=======
  if (ev.some(e => e[0] === 'age')) { particles = particles.filter(pt => { pt.x += pt.vx; pt.y += pt.vy; return --pt.life > 0; }); effects = effects.filter(e => ++e.t < e.dur); if (shake > 0) shake--; if (screenFlash > 0) screenFlash--; if (impactT > 0) impactT--; updateBlood(); players.forEach(q => { if (q.hudShake > 0) q.hudShake--; }); }   // M4-DET-02d: presentation ages its own lists once per full sim update, before this update's new events
>>>>>>> REPLACE
<<<<<<< SEARCH
    else if (type === 'shake') shake = Math.max(shake, args[0]);   // M4-DET-02a
=======
    else if (type === 'shake') shake = Math.max(shake, args[0]);   // M4-DET-02a
    else if (type === 'hudshake') players[args[0]].hudShake = args[1];   // M4-DET-02f
    else if (type === 'hud') players.forEach(q => { const s0 = q.hpShown || 0; if (q.hp <= s0) { q.hpShown = q.hp; q.hpTarget = q.hp; } else { if (q.hpTarget !== q.hp) { q.hpRoll = (q.hp - s0) / 6; q.hpTarget = q.hp; } q.hpShown = Math.min(q.hp, s0 + q.hpRoll); } });   // M4-DET-02f: the HUD percent roll-up
>>>>>>> REPLACE
