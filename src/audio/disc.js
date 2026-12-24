// Plays recorded music (ROADMAP M3-AUD-06). A track = parts in files of their own (app/music/<key>/<part>.mp3, pressed by tools/music/press.js): the bars of the part and the echo after them, so that the next part starts
// exactly on the beat while the last one still rings. The match leads it (M3-AUD-05): heat 2 = the end is near: at the next bar line the rush, then the climax round and round; heat 0 = nobody hits anybody: into the break.
// All files are fetched one after the other, in the order in which they are likely to be needed; only what plays now or next is unpacked (a part is 10 to 17 MB then).
export function discNext(D, p, heat) {   // the part after p
  if (heat === 2 && D.top.length) return D.top.includes(p) ? D.top[(D.top.indexOf(p) + 1) % D.top.length] : p === D.hot ? D.top[0] : D.hot || D.top[0];
  if (heat === 0 && p === D.calm) return p; return D.follow[p];
}
export function discCut(D, p, bar, heat) {   // may the match leave part p at the start of its bar `bar`? -> where to, or null
  if (heat === 2 && D.hot && p !== D.hot && !D.top.includes(p)) return D.hot; if (heat === 0 && D.calm && D.leave.includes(p) && bar % 8 === 0) return D.calm; return null;
}
export function openDisc(key, D, ac, out, fetchFile) {
  const parts = {}, bar = 240 / D.bpm, len = p => D.bars[p] * bar; let now = null, queued = null, from = { p: D.first, bar: 0 }, open = true;
  for (const p in D.bars) parts[p] = { raw: null, buf: null, bad: 0, busy: false };
  const near = p => [p, discNext(D, p, 1), D.hot, discNext(D, D.hot || p, 2), ...Object.keys(D.bars)].filter((q, i, L) => q && L.indexOf(q) === i);
  const load = async () => { for (const p of near(from.p)) for (const q = parts[p]; open && !q.raw && q.bad < 3;) try { q.raw = await fetchFile(`./app/music/${key}/${p}.mp3?v=${D.v}`); } catch (e) { q.bad++; } };
  const unpack = p => { const q = parts[p]; if (!q || q.buf || q.busy || !q.raw) return; q.busy = true; const no = () => { q.busy = false; q.bad = 3; q.raw = null; }, ok = b => { q.buf = b; q.busy = false; }; const r = ac.decodeAudioData(q.raw.slice(0), ok, no); if (r && r.catch) r.catch(no); };
  const ready = p => !!(parts[p] && parts[p].buf), after = (p, heat) => { let n = discNext(D, p, heat); for (let i = 0; i < 9 && parts[n].bad > 2; i++) n = discNext(D, n, heat); return n; };   // a part that cannot be had is passed over
  const need = (p, heat) => { const L = [p, after(p, heat), D.hot]; if (heat === 2) L.push(D.top[0]); if (heat === 0) L.push(D.calm); for (const k in parts) if (L.includes(k)) unpack(k); else parts[k].buf = null; };
  const play = (p, at, skip = 0) => { const src = ac.createBufferSource(), g = ac.createGain(), t = ac.currentTime, late = Math.max(0, t - (at - D.lead)); src.buffer = parts[p].buf; src.connect(g); g.connect(out); if (skip) src.start(at, D.lead + skip * bar); else src.start(Math.max(t, at - D.lead), late); return { p, at: at - skip * bar, end: at - skip * bar + len(p), src, g }; };
  const quiet = (q, at, sec) => { if (!q) return; const g = q.g.gain; if (g.cancelScheduledValues) g.cancelScheduledValues(at); g.setValueAtTime(1, at); g.linearRampToValueAtTime(0.0001, at + sec); q.src.stop(at + sec + 0.02); };
  load();
  return {
    part: () => (now ? now.p : null), ready: () => ready(from.p), broken: () => !now && parts[from.p].bad > 2,
    tick(heat) {   // heat 0 | 1 | 2; called every frame, plans a third of a second ahead
      const t = ac.currentTime; if (!now) { need(from.p, 1); if (!ready(from.p)) return; now = play(from.p, t + 0.08, from.bar); return; }
      if (queued && t >= queued.at - 0.01) { now = queued; queued = null; } need(queued ? queued.p : now.p, heat); if (queued) return;
      const b = Math.max(1, Math.ceil((t + 0.12 - now.at) / bar)), T = now.at + b * bar, to = b < D.bars[now.p] ? discCut(D, now.p, b, heat) : null;
      if (to && ready(to)) { if (T - t < 0.3) { quiet(now, T - 0.012, 0.03); queued = play(to, T); } return; }
      if (now.end - t < 0.34) { const n = after(now.p, heat); queued = play(ready(n) ? n : now.p, Math.max(now.end, t + 0.03)); }   // not there yet: the same once more
    },
    hush() { const t = ac.currentTime; if (!now) return; const q = queued && t >= queued.at ? queued : now; if (queued && queued !== q) quiet(queued, t, 0.02); quiet(q, t, 0.25); from = { p: q.p, bar: Math.max(0, Math.min(D.bars[q.p] - 1, Math.floor((t - q.at) / bar))) }; now = queued = null; },   // a pause: it goes on from the start of the bar
    stop(sec) { const t = ac.currentTime; open = false; quiet(now, t, sec); quiet(queued, t, sec); now = queued = null; },
  };
}
