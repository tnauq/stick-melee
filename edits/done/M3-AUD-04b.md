ITEM: M3-AUD-04b
CHANGELOG:
- m-sound cycles SFX volume 100/75/50/25/0 and updates label to SFX: N%
- settings.sound follows (true if vol > 0)
- TODO: M3-AUD-04b: m-sound cycles SFX bus volume
- Deviation: none
<<<<<<< SEARCH
  $('m-sound').textContent = settings.sound ? 'On' : 'Off';
=======
  $('m-sound').textContent = 'SFX: ' + (settings.sound ? settings.vol.sfx : 0) + '%';   // M3-AUD-04b
>>>>>>> REPLACE
<<<<<<< SEARCH
bindTap('m-sound', () => { settings.sound = !settings.sound; });
=======
const VOL_STEPS = [100, 75, 50, 25, 0];   // M3-AUD-04b (exact)
bindTap('m-sound', () => { const v = cycle(VOL_STEPS, settings.sound ? settings.vol.sfx : 0); settings.vol.sfx = v; settings.sound = v > 0; });   // M3-AUD-04b: SFX bus volume; 0 = sound off
>>>>>>> REPLACE
