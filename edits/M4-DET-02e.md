ITEM: M4-DET-02e
CHANGELOG:
- applyHit: strong hits emit('flash', 'impact') instead of setting impactT / lastFlashF
- koEffects: KO emits('flash', 'screen') instead of setting screenFlash / lastFlashF (slowmo stays)
- simStep: removed screenFlash / impactT countdowns (now in presentEvents aging)
- presentEvents: handles 'flash' events with M3-A11Y-02a rules (flashMode, lastFlashF, reduced rate)
- presentEvents aging: also counts down screenFlash and impactT
- TODO: M4-DET-02e: full-screen flashes (KO and impact) are presentation; sim writes none of screenFlash / impactT / lastFlashF
- Deviation: none
<<<<<<< SEARCH
  if (kb > IMPACT_KB && flashMode() !== 'off' && !(flashMode() === 'reduced' && frame - lastFlashF < 20)) { impactT = 2; lastFlashF = frame; }   // M3-A11Y-02a: reduced = one full-screen flash per 20 updates
=======
  if (kb > IMPACT_KB) emit('flash', 'impact');   // M4-DET-02e: the impact frame is presentation (presentEvents applies the flash setting)
>>>>>>> REPLACE
<<<<<<< SEARCH
  const fm = flashMode(); screenFlash = fm === 'off' || (fm === 'reduced' && frame - lastFlashF < 20) ? 0 : 12; if (screenFlash) lastFlashF = frame; emit('shake', 24); slowmo = 40;   // M3-A11Y-02a
=======
  emit('flash', 'screen'); emit('shake', 24); slowmo = 40;   // M3-A11Y-02a
>>>>>>> REPLACE
<<<<<<< SEARCH
  if (screenFlash > 0) screenFlash--;
  if (impactT > 0) impactT--;
=======
  // M4-DET-02e: the screenFlash / impactT countdowns are in presentEvents' aging
>>>>>>> REPLACE
<<<<<<< SEARCH
    else if (type === 'shake') shake = Math.max(shake, args[0]);   // M4-DET-02a
=======
    else if (type === 'shake') shake = Math.max(shake, args[0]);   // M4-DET-02a
    else if (type === 'flash') { const fm = flashMode(), ok = fm !== 'off' && !(fm === 'reduced' && frame - lastFlashF < 20); if (args[0] === 'screen') screenFlash = ok ? 12 : 0; else if (ok) impactT = 2; if (ok) lastFlashF = frame; }   // M4-DET-02e: full-screen flashes are presentation (M3-A11Y-02a rules)
>>>>>>> REPLACE
<<<<<<< SEARCH
effects = effects.filter(e => ++e.t < e.dur); if (shake > 0) shake--; }
=======
effects = effects.filter(e => ++e.t < e.dur); if (shake > 0) shake--; if (screenFlash > 0) screenFlash--; if (impactT > 0) impactT--; }
>>>>>>> REPLACE
