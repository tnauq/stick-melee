ITEM: M3-AUD-04a
CHANGELOG:
- Added AUDIO module: one AudioContext with master/music/sfx/voice buses (M3-AUD-04a)
- MUSIC and SFX connect to their buses and call AUDIO.ctx() for resume + vol
- sanitizeSettings builds fresh settings.vol {master,music,sfx,voice} percent 0-100
- TODO: M3-AUD-04a: one AudioContext, buses master <- music/sfx/voice, volume 0-100 per bus
- Deviation: none
<<<<<<< SEARCH
      const C = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
      if (!C) return null;
      try { ac = new C(); out = ac.createGain(); out.connect(ac.destination); } catch (e) { ac = null; return null; }
=======
      ac = AUDIO.ctx(); if (!ac) return null;
      out = ac.createGain(); out.connect(AUDIO.buses.music);
>>>>>>> REPLACE
<<<<<<< SEARCH
    if (ac.state === 'suspended' && ac.resume) ac.resume();
=======
    AUDIO.ctx();   // resumes the context and applies settings.vol
>>>>>>> REPLACE
<<<<<<< SEARCH
      const C = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
      if (!C) return null;
      try { ac = new C(); } catch (e) { return null; }
=======
      ac = AUDIO.ctx(); if (!ac) return null;
>>>>>>> REPLACE
<<<<<<< SEARCH
    if (ac.state === 'suspended') ac.resume();
=======
    AUDIO.ctx();
>>>>>>> REPLACE
<<<<<<< SEARCH
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
=======
    o.connect(g).connect(AUDIO.buses.sfx); o.start(t); o.stop(t + dur + 0.02);
>>>>>>> REPLACE
<<<<<<< SEARCH
    src.connect(f).connect(g).connect(a.destination); src.start(t); src.stop(t + dur + 0.02);
=======
    src.connect(f).connect(g).connect(AUDIO.buses.sfx); src.start(t); src.stop(t + dur + 0.02);
>>>>>>> REPLACE
<<<<<<< SEARCH
  if (typeof raw.shieldToggle === 'boolean') out.shieldToggle = raw.shieldToggle;   // M3-A11Y-04a (default absent = off)
=======
  if (typeof raw.shieldToggle === 'boolean') out.shieldToggle = raw.shieldToggle;   // M3-A11Y-04a (default absent = off)
  out.vol = {}; for (const k of ['master', 'music', 'sfx', 'voice']) { const v = raw.vol && raw.vol[k]; out.vol[k] = typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(100, Math.round(v))) : 100; }   // M3-AUD-04a: percent per bus
>>>>>>> REPLACE
<<<<<<< SEARCH
const MUSIC = (() => {
=======
const AUDIO = (() => {
  let ac = null, buses = {};
  function ctx() {
    if (!ac) {
      const C = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
      if (!C) return null;
      try {
        ac = new C();
        buses.master = ac.createGain(); buses.master.connect(ac.destination);
        for (const k of ['music', 'sfx', 'voice']) { buses[k] = ac.createGain(); buses[k].connect(buses.master); }
      } catch (e) { ac = null; return null; }
    }
    if (ac.state === 'suspended' && ac.resume) ac.resume();
    const vol = settings.vol || {};
    for (const k of ['master', 'music', 'sfx', 'voice']) if (buses[k]) buses[k].gain.value = (vol[k] == null ? 100 : vol[k]) / 100;
    return ac;
  }
  return { ctx, buses };
})();   // M3-AUD-04a: one AudioContext (iOS), buses master <- music / sfx / voice (voice: announcer, M3-AUD-03)
const MUSIC = (() => {
>>>>>>> REPLACE
