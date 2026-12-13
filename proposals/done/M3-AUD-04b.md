PROPOSAL: M3-AUD-04b
Lane: Harper | After: none
Why: settings.vol.master/music/sfx/voice exist (M3-AUD-04a) but the title has no way to change them. The Sound row already has m-sound and m-music; FIGHT! ends at 354 of 375 px so no room for a new row.
Change: Reuse the existing Sound row buttons. m-sound cycles settings.vol.sfx through [100, 50, 0] and sets settings.sound = vol > 0. m-music cycles settings.vol.music through [100, 50, 0] (and maps the old settings.music 0/1/2 to the nearest). Update labels in refreshMenu. Keep master and voice at 100 for now (later items).
Data: estimate 100/50/0 steps (matches existing shake cycle style; no Melee volume data).
Pitfall: Do not add a new HTML row or buttons. Do not break the existing settings.music / settings.sound behaviour that MUSIC and SFX still read. Do not share the vol object across settings copies.
Done when: m-sound label cycles "SFX: 100" -> "SFX: 50" -> "SFX: 0" -> "SFX: 100" and settings.vol.sfx matches; same for m-music "Music: 100" etc. Existing music/sound tests keep passing. Title still fits 667x375.
Edit sites: view/index-12.txt refreshMenu and the two bindTap lines; no other open item touches the title menu buttons.
<<<<<<< ANCHOR view/index-12.txt
  $('m-sound').textContent = settings.sound ? 'On' : 'Off';
  $('m-music').textContent = 'Music: ' + (MUSIC_NAMES[settings.music] || 'Off');
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-12.txt
bindTap('m-sound', () => { settings.sound = !settings.sound; });
bindTap('m-music', () => { settings.music = ((settings.music | 0) + 1) % MUSIC_VOLS.length; });
>>>>>>> ANCHOR

# CI CHECK 2026-12-13T14:14:41-06:00 OK (2 anchors unique, M3-AUD-04b is TODO)
# REVIEWED 2026-12-13T14:34-06:00 -> item 53 (narrowed: m-sound cycles the SFX bus VOL_STEPS 100/75/50/25/0 with settings.sound kept in step; m-music left as is (its tests and Off/Low/High stay); section 261)
