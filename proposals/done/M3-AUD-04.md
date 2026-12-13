PROPOSAL: M3-AUD-04
Lane: Harper | After: none
Why: MUSIC and SFX each create their own AudioContext and connect gains straight to destination. No shared context, no master/music/sfx buses, settings.music is 0/1/2 discrete, no 0-100 per bus.
Change: One shared AudioContext. Create masterGain, musicGain, sfxGain. MUSIC.out connects to musicGain; SFX tones/noise connect to sfxGain; both to masterGain to destination. settings.vol = {master:100, music:100, sfx:100}; apply in ensure/A. Update fakeAudio() in tests to find musicGain (the one connected via music bus).
Data: estimate; volumes 0-100 as percent.
Pitfall: Keep unlock() and resume on gesture. Do not break existing MUSIC.tick or SFX.hit calls.
Done when: one AudioContext; music and sfx routes through separate gains; settings.vol.music=0 silences music only; fakeAudio finds the music bus gain.
Edit sites: MUSIC and SFX constructors in view/index-08.txt.
<<<<<<< ANCHOR view/index-08.txt
const MUSIC = (() => {
  let ac = null, out = null, song = null, step = 0, nextT = 0, duckT = 0;
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-08.txt
const SFX = (() => {
  let ac = null, noiseBuf = null;
>>>>>>> ANCHOR

# CI CHECK 2026-12-13T04:14:58-06:00 OK (2 anchors unique, M3-AUD-04 is TODO)
# REVIEWED 2026-12-13T08:55-06:00 -> Backlog [READY] 123 (4 buses incl. voice, AUDIO.ctx applies settings.vol every call, vol sanitized 0-100 and kept out of SETTINGS_DEFAULTS, harness musicOut via AUDIO.buses.music, section 256)
