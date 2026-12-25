// Everything that is heard: the synthesizer of the music, the sounds, the announcer.
import { Math } from '../sim/exact.js';
import { DISCS } from '../data/discs.js';
import { MUSIC_VOLS, SONGS } from '../data/songs.js';
import { compose } from '../data/tracks.js';
import { voiceOf } from '../data/voices.js';
import { countdown, gameMode, matchFrames, matchState, players, rules, settings, slotOf, solo, suddenDeathOn } from '../sim/world.js';
import { openDisc } from './disc.js';
import { fxRandom } from '../render/effects.js';
import { ROOM_MOODS } from '../ui/jukebox.js';
import { entrance, PRESENT, screen } from '../ui/now.js';
import { roomMood } from '../ui/jukeroom.js';
import { ACCENTS, tongue, tr } from '../ui/words.js';

// Background music: one synthesized 16-step loop per stage on its own AudioContext + gain, so settings.music
// (0 Off / 1 Low / 2 High) is separate from settings.sound (SFX). MUSIC.tick() runs from update(), so music only
// advances while a match is playing: pause, game over and the title stop it within the 0.2 s look-ahead.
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
    for (const k of ['master', 'music', 'sfx', 'voice']) if (buses[k]) buses[k].gain.value = (k === 'master' && PRESENT.mute ? 0 : vol[k] == null ? 100 : vol[k]) / 100;
    return ac;
  }
  return { ctx, buses };
})();   // M3-AUD-04a: one AudioContext (iOS), buses master <- music / sfx / voice (voice: announcer, M3-AUD-03)
export function soundTap() {   // (exact name) M5-SOC-01: everything that is heard once more as a stream, for the film of a clip; null = there is no sound
  const ac = AUDIO.ctx(); if (!ac || !ac.createMediaStreamDestination) return null; const d = ac.createMediaStreamDestination(); AUDIO.buses.master.connect(d); return { stream: d.stream, end() { AUDIO.buses.master.disconnect(d); } };
}
function musicHeat(calm) {   // (exact name) M3-AUD-05: 2 = the end is near (somebody's last stock, the last 30 s, sudden death, the boss at half his health, the last three targets); 0 = nobody has hit anybody for 8 s (calm = updates since); 1 = a fight
  if (screen === 'tracks') return ROOM_MOODS[roomMood][1]; if (matchState !== 'playing' || gameMode === 'training' || countdown > 0 || entrance) return 1; const B = solo && solo.S && (solo.S.boss || solo.S.wood), live = players.filter(p => p.stocks > 0 && !slotOf(p).idle && !slotOf(p).wire);
  if (B ? (B.part ? B.part === 'three' : B.hp <= B.max / 2) : suddenDeathOn || (rules.time > 0 && rules.time * 3600 - matchFrames <= 1800) || (rules.stocks > 1 && live.some(p => p.stocks === 1)) || (solo && solo.S.targets && solo.S.left <= 3)) return 2; return calm > 480 ? 0 : 1;
}
export const MUSIC = (() => {
  let ac = null, out = null, song = null, step = 0, nextT = 0, duckT = 0, tune = null, hiss = null, disc = null, discOut = null, want = null, asked = 0, ticked = 0, calm = 0, now = null;   // now = the name of what was asked for; disc = recorded music (src/audio/disc.js), want = whose, asked = since when (s), calm = updates since the last hit   // tune = a track of src/data/tracks.js (M3-AUD-02), song = a 16-step loop (the title's)
  const hz = n => 440 * Math.pow(2, (n - 69) / 12);
  function ensure() {
    if (!MUSIC_VOLS[settings.music]) return null;
    if (!ac) {
      ac = AUDIO.ctx(); if (!ac) return null;
      out = ac.createGain(); out.connect(AUDIO.buses.music);
    }
    AUDIO.ctx();   // resumes the context and applies settings.vol
    out.gain.value = MUSIC_VOLS[settings.music] * 0.25 * (duckT > 0 ? 0.4 : 1); if (disc) discOut.gain.value = MUSIC_VOLS[settings.music] * DISCS[want].gain * (duckT > 0 ? 0.4 : 1);
    return ac;
  }
  function note(n, t, dur, type, vol) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(hz(n), t);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(t, dur, low, vol) {   // snare and hats: a burst of noise above `low` Hz
    if (!hiss) { hiss = ac.createBuffer(1, Math.floor((ac.sampleRate || 44100) * 0.3), ac.sampleRate || 44100); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = hiss; f.type = 'highpass'; f.frequency.value = low; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t + dur + 0.02);
  }
  function kick(t) { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(46, t + 0.09); g.gain.setValueAtTime(0.85, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.16); o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.18); }
  function beat(T, i, t, sp) {   // M3-AUD-02: one step of a track
    if (T.bass[i]) note(T.bass[i], t, sp * 1.8, 'triangle', 0.55); if (T.lead[i]) note(T.lead[i][0], t, sp * (T.lead[i][1] + 0.7), T.wave, { square: 0.12, sawtooth: 0.11, triangle: 0.3 }[T.wave]);
    if (T.pad[i]) T.pad[i].forEach(n => note(n, t, sp * 15.5, 'triangle', 0.075)); if (T.kick[i]) kick(t); if (T.snare[i]) noise(t, 0.13, 1500, 0.3); if (T.hat[i]) noise(t, T.hat[i] === 2 ? 0.14 : 0.04, 7000, 0.11);
  }
  return {
    unlock() { ensure(); },   // called from every tap / key / touch handler: WebKit only starts audio inside a user gesture
    start(stage) { tune = compose(stage); song = tune || SONGS[stage] || SONGS.battlefield; now = tune || SONGS[stage] ? stage : 'battlefield'; step = 0; nextT = 0; calm = 0; if (disc) disc.stop(0.4); disc = null; want = DISCS[stage] ? stage : null; },
    stop() { if (disc) disc.stop(0.4); disc = want = song = tune = null; },
    part: () => (want && disc && !disc.broken() ? disc.part() || '' : null),   // which part of a recording plays; '' = it is on its way; null = no recording
    rest() { if (disc && ac.currentTime - ticked > 0.2) disc.hush(); },   // the game stands still: so does the recording
    playing: () => (song ? now : null),
    tick() {
      if (duckT > 0) duckT--;
      if (!song) return; const a = ensure(); if (!a) return; ticked = a.currentTime; calm = players.some(p => p.hitstun > 0 || p.shieldStun > 0) ? 0 : calm + 1;
      if (want && DISCS[want] && !disc) { if (!discOut) { discOut = ac.createGain(); discOut.connect(AUDIO.buses.music); } asked = a.currentTime; disc = openDisc(want, DISCS[want], ac, discOut, url => fetch(url).then(q => { if (!q.ok) throw new Error(url); return q.arrayBuffer(); })); ensure(); }
      if (disc) { disc.tick(musicHeat(calm)); if (disc.part() || (!disc.broken() && a.currentTime - asked < 4)) { nextT = 0; return; } }   // on its way: a little silence, then the old track until it is there
      const sp = 60 / song.bpm / 4;
      if (nextT < a.currentTime) nextT = a.currentTime + 0.05;   // first note, or we fell behind (tab hidden, pause)
      while (nextT < a.currentTime + 0.2) {
        if (tune) { beat(tune, step % tune.n, nextT, sp); step++; nextT += sp; continue; }
        const i = step % 16;
        if (song.bass[i]) note(song.bass[i], nextT, sp * 1.8, 'triangle', 0.5);
        if (song.lead[i]) note(song.lead[i], nextT, sp * 1.5, 'square', 0.16);
        step++; nextT += sp;
      }
    },
    sting() {
      const a = ensure(); if (!a) return; duckT = 60;
      [84, 79, 72, 67].forEach((n, i) => note(n, a.currentTime + 0.02 + i * 0.07, 0.1, 'square', 0.6));
    },
  };
})();
export function say(text) {   // M3-AUD-03 (exact name): the announcer: the browser's own speech, as loud as the sound effects; presentation only
  const S = window.speechSynthesis, U = window.SpeechSynthesisUtterance, v = settings.vol || {}, k = q => (v[q] === undefined ? 100 : v[q]) / 100; if (!S || !U || !text || settings.announcer === false || !settings.sound) return;
  try { const u = new U(tr(text)); u.lang = ACCENTS[tongue.key] || 'en-US'; u.rate = 1.12; u.pitch = 0.55; u.volume = Math.min(1, k('sfx') * k('voice') * k('master')); S.cancel(); S.speak(u); } catch (e) {}
}
export const SFX = (() => {
  let ac = null, noiseBuf = null, held = null;   // held = the volumes of what is starting now, when somebody may want to cut it off
  function A() {
    if (!settings.sound) return null;
    if (!ac) {
      ac = AUDIO.ctx(); if (!ac) return null;
      noiseBuf = ac.createBuffer(1, ac.sampleRate * 0.5, ac.sampleRate);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = fxRandom() * 2 - 1;
    }
    AUDIO.ctx();
    return ac;
  }
  function tone(freq, dur, type = 'square', vol = 0.12, slideTo = 0, delay = 0) {
    const a = A(); if (!a) return;
    const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    o.connect(g).connect(AUDIO.buses.sfx); o.start(t); o.stop(t + dur + 0.02); if (held) held.push(g);
  }
  function noise(dur, vol = 0.2, freq = 1200, q = 0.8) {
    const a = A(); if (!a) return;
    const t = a.currentTime, src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    src.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    src.connect(f).connect(g).connect(AUDIO.buses.sfx); src.start(t); src.stop(t + dur + 0.02); if (held) held.push(g);
  }
  return {
    unlock: () => A(),
    hold(play) { held = []; play(); const L = held; held = null; return L; },   // M4-NET-01: plays something that may turn out not to have happened
    cut(L) { if (ac) for (const g of L) { try { const t = ac.currentTime; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, 0.008); } catch (e) { /* it is over already */ } } },
    // M3-AUD-01: kind = what the blow sounds like (voices.js), on top of the thud every hit has
    hit: (dmg, special, kind) => { const j = Math.min(1, dmg / 20); if (kind === 'blade') { tone(2100 - j * 500, 0.16 + j * 0.14, 'triangle', 0.09, 1500); tone(3300, 0.09, 'sine', 0.05, 2600); } else if (kind === 'zap') { for (let i = 0; i < 3; i++) tone(900 + i * 340, 0.05, 'sawtooth', 0.05 + j * 0.03, 240, i * 0.035); } else if (kind === 'slab') tone(92 - j * 24, 0.2 + j * 0.12, 'sine', 0.2, 38); else if (kind === 'wood') { tone(520 - j * 200, 0.07, 'triangle', 0.16, 240); tone(1180 - j * 300, 0.035, 'square', 0.05, 700); } else if (kind === 'bell') { for (const [f, v] of [[587, 0.14], [1409, 0.07], [2230, 0.035]]) tone(f, 0.7 + j * 0.6, 'sine', v); } else if (kind === 'snap') tone(1250, 0.04, 'square', 0.05, 520); else if (kind === 'soft') tone(420, 0.1, 'sine', 0.12, 190);
       const k = Math.min(1, dmg / 20); noise(0.08 + k * 0.12, 0.18 + k * 0.25, special ? 2400 : 900 - k * 400); tone(special ? 520 : 140 - k * 50, 0.1 + k * 0.1, special ? 'sawtooth' : 'square', 0.08 + k * 0.1, special ? 260 : 50); },
    block: () => { tone(880, 0.06, 'triangle', 0.1, 660); },
    shieldBreak: () => { noise(0.4, 0.3, 600); tone(300, 0.5, 'sawtooth', 0.12, 80); },
    jump: (f, again) => { const v = voiceOf(f), k = again ? 1.25 : 1; tone(v.jump[0] * k, 0.07, v.wave, v.wave === 'sawtooth' || v.wave === 'square' ? 0.04 : 0.06, v.jump[1] * k); },
    land: f => { const h = voiceOf(f).land; noise(0.05 + (h < 200 ? 0.05 : 0), h < 200 ? 0.14 : 0.08, h); },
    swing: (f, heavy, kind) => { const v = voiceOf(f), hz = v.swing * (heavy ? 0.72 : 1); noise(heavy ? 0.16 : 0.09, heavy ? 0.1 : 0.05, hz, 1.4); if (kind === 'blade') tone(hz * 0.8, heavy ? 0.14 : 0.08, 'sine', 0.018, hz * 1.3); else if (kind === 'zap') tone(1400, 0.05, 'sawtooth', 0.014, 500); },   // the air a move cuts, on its first active frame
    grab: () => tone(200, 0.06, 'square', 0.07, 260),
    throw: () => { noise(0.12, 0.15, 700); tone(180, 0.12, 'square', 0.08, 90); },
    twinkle: () => { tone(1568, 0.12, 'sine', 0.09); tone(2093, 0.18, 'sine', 0.08, 0, 0.07); },
    fall: () => { tone(1500, 1.05, 'sine', 0.045, 260); },   // M3-ART-03b: into the sky
    glass: () => { noise(0.14, 0.34, 520, 0.7); tone(150, 0.16, 'sine', 0.26, 55); tone(2700, 0.09, 'triangle', 0.035, 1900, 0.03); },
    lcancel: () => tone(1320, 0.04, 'sine', 0.05),
    tech: () => tone(660, 0.05, 'triangle', 0.08, 990),
    ko: f => { if (f) { const v = voiceOf(f); tone(v.yell, 0.42, v.wave, 0.07, v.yell * 0.42, 0.06); } noise(0.9, 0.4, 400, 0.5); tone(90, 0.9, 'sawtooth', 0.18, 30); tone(1200, 0.4, 'sine', 0.06, 300, 0.05); },
    boom: () => { noise(0.7, 0.45, 180, 0.4); noise(0.25, 0.3, 1400); tone(70, 0.8, 'sawtooth', 0.2, 26); tone(220, 0.35, 'square', 0.1, 55); },
    heal: () => { [523, 659, 784].forEach((f, i) => tone(f, 0.12, 'triangle', 0.09, 0, i * 0.07)); },
    star: () => { [659, 784, 988, 1319].forEach((f, i) => tone(f, 0.16, 'square', 0.07, 0, i * 0.08)); },
    horn: () => { for (let i = 0; i < 3; i++) { tone(233, 0.24, 'sawtooth', 0.07, 0, i * 0.42); tone(277, 0.24, 'square', 0.04, 0, i * 0.42); } },
    menu: () => tone(740, 0.05, 'square', 0.05),
    key: (k = 1) => { tone(620 * k, 0.03, 'square', 0.045); noise(0.02, 0.05, 3000); },   // M3-BOSS-02: a key is pressed; steam from a pipe
    hiss: () => noise(0.6, 0.12, 3400, 0.7),
    boing: () => { tone(150, 0.3, 'sine', 0.14, 560); tone(76, 0.18, 'triangle', 0.12, 260); }, puff: () => noise(0.45, 0.13, 760, 0.5), wow: () => { tone(494, 0.8, 'sine', 0.06, 247); tone(330, 0.8, 'triangle', 0.05, 660, 0.05); },   // M2-STG-12 / M2-FTR-SHROOM: a spring, a cloud of spores, left becomes right
    count: (go) => { tone(go ? 880 : 440, go ? 0.35 : 0.15, 'square', 0.08); say(go ? 'Go!' : String(Math.round(countdown / 60))); },
  };
})();
