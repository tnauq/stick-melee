ITEM: M4-DET-02a
CHANGELOG:
- Screen shake is now presentation: sim emits 'shake' events instead of writing shake directly in 6 places; presentEvents applies Math.max
- TODO: M4-DET-02a: screen shake is presentation: the sim emits 'shake' events (section 308)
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
startAction(p, 'knockdown'); shake = Math.max(shake, 3); return; }
=======
startAction(p, 'knockdown'); emit('shake', 3); return; }
>>>>>>> REPLACE
<<<<<<< SEARCH
      shake = Math.max(shake, 3);
=======
      emit('shake', 3);   // M4-DET-02a
>>>>>>> REPLACE
<<<<<<< SEARCH
shake = 24; slowmo = 40;
=======
emit('shake', 24); slowmo = 40;
>>>>>>> REPLACE
<<<<<<< SEARCH
shake = Math.max(shake, 2);   // M2-STG-05b
=======
emit('shake', 2);   // M2-STG-05b
>>>>>>> REPLACE
<<<<<<< SEARCH
    else if (type === 'blood') spawnBlood(...args);
=======
    else if (type === 'blood') spawnBlood(...args);
    else if (type === 'shake') shake = Math.max(shake, args[0]);   // M4-DET-02a
>>>>>>> REPLACE
