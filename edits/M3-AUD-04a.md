ITEM: M3-AUD-04a
CHANGELOG:
- Added AUDIO module with one AudioContext and master/music/sfx/voice gain buses; MUSIC and SFX now route through them; sanitizeSettings adds vol per bus
- TODO: M3-AUD-04a: one AudioContext (iOS), buses master <- music / sfx / voice (voice: announcer, M3-AUD-03)
- Deviation: none
<<<<<<< SEARCH
const MUSIC = (() => {
=======
const AUDIO = (() => {   // M3-AUD-04a: one AudioContext (iOS), buses master <- music / sfx / voice (voice: announcer, M3-AUD-03)
  let ac = null, buses = null;
  function ctx() {
    if (!ac) {
      const C = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
      if (!C) return null;
      try { ac = new C(); } catch (e) { return null; }
      buses = { master: ac.createGain(), music: ac.createGain(), sfx: ac.createGain(), voice: ac.createGain() };
      buses.master.connect(ac.destination);
      buses.music.connect(buses.master);
      buses.sfx.connect(buses.master);
      buses.voice.connect(buses.master);
    }
    if (ac.state === 'suspended' && ac.resume) ac.resume();
    const vol = settings.vol || {};
    for (const key of ['master', 'music', 'sfx', 'voice']) {
      const v = vol[key];
      buses[key].gain.value = (v == null ? 100 : v) / 100;
    }
    return ac;
  }
  return { ctx, get buses() { return buses; } };
})();
const MUSIC = (() => {
>>>>>>> REPLACE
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
