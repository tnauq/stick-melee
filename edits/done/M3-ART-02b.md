ITEM: M3-ART-02b
CHANGELOG:
- Extended FX_KINDS with star (white star for normal hits)
- Emit 'star' fx on normal hits in applyHit (before sfx)
- Draw 4-line white star in drawEffects
- TODO: section 266 M3-ART-02b passes
- Deviation: none

<<<<<<< SEARCH
rays: { dur: 16, color: '#fff', r: 60 }
=======
rays: { dur: 16, color: '#fff', r: 60 }, star: { dur: 10, color: '#fff', r: 16 }
>>>>>>> REPLACE

<<<<<<< SEARCH
  emit('sfx', 'hit', dmg, isSp);
=======
  emit('fx', 'star', victim.x, victim.y - 20, { r: Math.min(30, 12 + dealt) });   // M3-ART-02b
  emit('sfx', 'hit', dmg, isSp);
>>>>>>> REPLACE

<<<<<<< SEARCH
    else if (e.kind === 'vstreak') {
=======
    else if (e.kind === 'star') { ctx.lineWidth = 2; const len = e.r * (0.6 + 0.4 * f); for (let i = 0; i < 4; i++) { const ang = i * Math.PI/4; ctx.beginPath(); ctx.moveTo(e.x - Math.cos(ang)*len, e.y - Math.sin(ang)*len); ctx.lineTo(e.x + Math.cos(ang)*len, e.y + Math.sin(ang)*len); ctx.stroke(); } }
    else if (e.kind === 'vstreak') {
>>>>>>> REPLACE
