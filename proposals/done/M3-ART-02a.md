PROPOSAL: M3-ART-02a
Lane: Lucas | After: none
Why: effects array pushes kinds ring / shock / streak / koblast / vstreak (see shieldBreak, onLand, etc.). M1-HIT-04e adds fire/darkness via spawnParticles. Missing clank spark, shield-hit ripple, strong-hit rays (ROADMAP M3-ART-02).
Change: Propose adding emit points: in clankCheck for clank (white spark), in applyHit shield path for shieldripple (expanding circle), in applyHit when kb > 80 for strongrays (radial lines). Use existing effects.push({ kind: 'newkind', ... }) pattern; define draw in drawEffects if needed.
Data: estimate; visual only.
Pitfall: do not change hitlag, damage, or existing particle counts; G5 visual fidelity.
Done when: clank, shield hit, and strong hit each produce a distinct new effect particle; existing visual tests pass.
Edit sites: effects.push sites in index-07.txt (onLand, shieldBreak), applyHit in index-05.txt, clankCheck in index-10.txt, drawEffects in index-11.txt.
<<<<<<< ANCHOR view/index-07.txt
  effects.push({ kind: 'ring', x: p.x, y: p.y - 20, t: 0, dur: 18, color: '#0ff', r: 20 });
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-07.txt
      effects.push({ kind: 'ring', x: p.x, y: p.y + 30, t: 0, dur: 10, color: '#fff', r: 12 });
>>>>>>> ANCHOR

# CI CHECK 2026-12-13T14:15:50-06:00 OK (2 anchors unique, M3-ART-02a is TODO)
# REVIEWED 2026-12-13T14:34-06:00 -> Backlog [READY] 125 (rewritten: presentation event emit('fx', ...) instead of effects.push from the sim; exact anchors, FX_KINDS, shapes; the star split off as [READY] 126; sections 264 / 266)
