ITEM: M4-DET-02a
CHANGELOG:
- Replace sim shake assignments with emit('shake', n) in applyHit (shield + hit), onLand (2 knockdowns), koEffects, arena tremor
- Handle 'shake' event in presentEvents: shake = Math.max(shake, args[0])
- TODO: section 308 M4-DET-02a: TODO line passes
- Deviation: none
<<<<<<< SEARCH
    shake = Math.min(6, 2 + Math.floor(dmg / 5));
=======
    emit('shake', Math.min(6, 2 + Math.floor(dmg / 5)));   // M4-DET-02a: screen shake is presentation
>>>>>>> REPLACE
<<<<<<< SEARCH
  shake = Math.min(8, 3 + Math.floor(dmg / 4));
=======
  emit('shake', Math.min(8, 3 + Math.floor(dmg / 4)));   // M4-DET-02a
>>>>>>> REPLACE
<<<<<<< SEARCH
          if (tt === 'none') { p.vx *= 0.3; startAction(p, 'knockdown'); shake = Math.max(shake, 3); return; }
=======
          if (tt === 'none') { p.vx *= 0.3; startAction(p, 'knockdown'); emit('shake', 3); return; }
>>>>>>> REPLACE
<<<<<<< SEARCH
      shake = Math.max(shake, 3);
=======
      emit('shake', 3);   // M4-DET-02a
>>>>>>> REPLACE
<<<<<<< SEARCH
  const fm = flashMode(); screenFlash = fm === 'off' || (fm === 'reduced' && frame - lastFlashF < 20) ? 0 : 12; if (screenFlash) lastFlashF = frame; shake = 24; slowmo = 40;   // M3-A11Y-02a
=======
  const fm = flashMode(); screenFlash = fm === 'off' || (fm === 'reduced' && frame - lastFlashF < 20) ? 0 : 12; if (screenFlash) lastFlashF = frame; emit('shake', 24); slowmo = 40;   // M3-A11Y-02a
>>>>>>> REPLACE
<<<<<<< SEARCH
  if (currentStage === 'arena' && arenaWarn(matchFrames)) shake = Math.max(shake, 2);   // M2-STG-05b: the tremor before a transformation (geometry = parts c-d)
=======
  if (currentStage === 'arena' && arenaWarn(matchFrames)) emit('shake', 2);   // M2-STG-05b
>>>>>>> REPLACE
<<<<<<< SEARCH
    else if (type === 'blood') spawnBlood(...args);
=======
    else if (type === 'blood') spawnBlood(...args);
    else if (type === 'shake') shake = Math.max(shake, args[0]);   // M4-DET-02a
>>>>>>> REPLACE
