// The record press (owner request 2026-12-23): turns a score into recorded music. It renders every part of a song on its own (its bars and the echo after them), masters all of them alike
// and writes app/music/<key>/<part>.mp3; the numbers the player needs (src/audio/disc.js) are in src/data/discs.js.   node tools/music/press.js <key> [--wav <folder>] [--only <part>,<part>]
// Needs Playwright with Chromium (tools/music/hard plays through WebAudio) and ffmpeg. A browser never runs any of this.
'use strict';
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process'), ROOT = path.join(__dirname, '..', '..'), RATE = 44100, LEAD = 0.05;
const arg = k => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : null; };
const { SONGS_PRESSED } = require('./songs.js');
function ff(args, input) { const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', ...args], { input, maxBuffer: 1 << 30 }); if (r.status !== 0) throw new Error('ffmpeg: ' + r.stderr.toString().slice(-600)); return r; }
const raw = C => { const n = C[0].length, b = Buffer.alloc(n * 8); for (let i = 0; i < n; i++) { b.writeFloatLE(C[0][i], i * 8); b.writeFloatLE(C[1][i], i * 8 + 4); } return b; };
function loudness(C) { const t = ff(['-f', 'f32le', '-ar', String(RATE), '-ac', '2', '-i', '-', '-af', 'ebur128=peak=true', '-f', 'null', '-'], raw(C)).stderr.toString(), S = t.slice(t.lastIndexOf('Summary:')), g = k => +(new RegExp(k + ':\\s+(-?[\\d.]+|-inf)').exec(S) || [0, 'NaN'])[1]; return { lufs: g('I'), range: g('LRA'), peak: g('Peak') }; }
// ---- mastering: the lows in the middle, a soft knee, a limiter that sees 3 ms ahead. The same gain for every part, so that they fit together.
function master(parts, want, tone = []) {
  for (const C of Object.values(parts)) { for (const c of C) { biquad(c, 'hp', 27, 0.7); tone.forEach(q => biquad(c, ...q)); } lowsToMiddle(C, 110); }
  let gain = 1; const loud = parts[want.part]; for (let k = 0; k < 4; k++) { const L = loudness(limit(loud, gain, want.peak)); gain *= Math.pow(10, (want.lufs - L.lufs) / 20); }
  const out = {}; for (const p in parts) out[p] = limit(parts[p], gain, want.peak); return { out, gain };
}
function biquad(x, type, hz, q = 0.707, db = 0) {
  const w = 2 * Math.PI * hz / RATE, c = Math.cos(w), s = Math.sin(w), al = s / (2 * q), A = Math.pow(10, db / 40), r = 2 * Math.sqrt(A) * al; let b0, b1, b2, a0, a1, a2;
  if (type === 'lp') { b1 = 1 - c; b0 = b2 = b1 / 2; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; } else if (type === 'hp') { b1 = -(1 + c); b0 = b2 = -b1 / 2; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
  else if (type === 'bell') { b0 = 1 + al * A; b1 = -2 * c; b2 = 1 - al * A; a0 = 1 + al / A; a1 = -2 * c; a2 = 1 - al / A; } else if (type === 'lo') { b0 = A * (A + 1 - (A - 1) * c + r); b1 = 2 * A * (A - 1 - (A + 1) * c); b2 = A * (A + 1 - (A - 1) * c - r); a0 = A + 1 + (A - 1) * c + r; a1 = -2 * (A - 1 + (A + 1) * c); a2 = A + 1 + (A - 1) * c - r; }
  else { b0 = A * (A + 1 + (A - 1) * c + r); b1 = -2 * A * (A - 1 + (A + 1) * c); b2 = A * (A + 1 + (A - 1) * c - r); a0 = A + 1 - (A - 1) * c + r; a1 = 2 * (A - 1 - (A + 1) * c); a2 = A + 1 - (A - 1) * c - r; }
  b0 /= a0; b1 /= a0; b2 /= a0; a1 /= a0; a2 /= a0; let z1 = 0, z2 = 0; for (let i = 0; i < x.length; i++) { const v = x[i], y = b0 * v + z1; z1 = b1 * v - a1 * y + z2; z2 = b2 * v - a2 * y; x[i] = y; } return x;
}
function lowsToMiddle([l, r], hz) { const s = new Float64Array(l.length); for (let i = 0; i < l.length; i++) s[i] = (l[i] - r[i]) / 2; biquad(s, 'hp', hz, 0.6); for (let i = 0; i < l.length; i++) { const m = (l[i] + r[i]) / 2; l[i] = m + s[i]; r[i] = m - s[i]; } }
function limit(C, gain, top) {   // top in dB; soft from 4 dB below it, then what is still over is turned down 3 ms before it comes
  const T = Math.pow(10, top / 20), knee = T * 0.63, n = C[0].length, A = Math.round(RATE * 0.003), rel = Math.exp(-1 / (RATE * 0.09)), soft = v => { const a = Math.abs(v); return a < knee ? v : Math.sign(v) * (knee + (T * 1.35 - knee) * Math.tanh((a - knee) / (T * 1.35 - knee))); };
  const Q = C.map(c => Float64Array.from(c, v => soft(v * gain))), need = new Float64Array(n + A); for (let i = 0; i < n; i++) { const m = Math.max(Math.abs(Q[0][i]), Math.abs(Q[1][i])); need[i] = m > T ? T / m : 1; } need.fill(1, n);
  const low = new Float64Array(n), dq = new Int32Array(n + A + 1); let h = 0, t = 0; for (let i = 0; i < n + A; i++) { while (t > h && need[dq[t - 1]] >= need[i]) t--; dq[t++] = i; if (dq[h] < i - A) h++; if (i >= A) low[i - A] = need[dq[h]]; }   // the least gain of the next 3 ms
  let g = 1, sum = 0; const box = new Float64Array(A); box.fill(1); sum = A; let at = 0; const out = [new Float32Array(n), new Float32Array(n)]; for (let i = 0; i < n; i++) { g = Math.min(low[i], 1 - (1 - g) * rel); sum += g - box[at]; box[at] = g; at = (at + 1) % A; const k = Math.min(sum / A, 1); out[0][i] = Q[0][i] * k; out[1][i] = Q[1][i] * k; } return out;
}
async function hardParts(score, only) {   // the hardstyle band: its desk plays through WebAudio, so Chromium renders
  const { chromium } = require('playwright'), { startPageServer } = require('../page-server.js'), srv = await startPageServer(path.join(ROOT, 'index.html')), b = await chromium.launch(), pg = await b.newPage(), out = {}; pg.on('pageerror', e => { throw e; });
  await pg.goto(srv.url.replace('index.html', 'tools/music/blank.html')).catch(() => {}); const info = await pg.evaluate(async key => { const { songs } = await import('/tools/music/hard/song.js'), S = songs.songOf(key); return { bpm: S.bpm, marks: S.marks, n: S.steps.length, again: S.again }; }, score);
  const names = Object.keys(info.marks), meta = []; for (let k = 0; k < names.length; k++) { const p = names[k], a = info.marks[p], z = k + 1 < names.length ? info.marks[names[k + 1]] : info.n; meta.push([p, (z - a) / 16]); if (only && !only.includes(p)) continue;
    const b64 = await pg.evaluate(async ([key, a, z, lead, rate]) => { const { songs } = await import('/tools/music/hard/song.js'), { makeStudio } = await import('/tools/music/hard/desk.js'), S = songs.songOf(key), sp = 15 / S.bpm, ac = new OfflineAudioContext(2, Math.ceil((lead + (z - a) * sp + 4) * rate), rate), D = makeStudio(ac, ac.destination); D.tempo(sp); for (let i = a; i < z; i++) S.steps[i].forEach(v => D.play(v, lead + (i - a) * sp, sp, S.bpm)); const B = await ac.startRendering(), n = B.length, f = new Float32Array(n * 2); f.set(B.getChannelData(0), 0); f.set(B.getChannelData(1), n); const u = new Uint8Array(f.buffer); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); }, [score, a, z, LEAD, RATE]);
    const u = Buffer.from(b64, 'base64'), f = new Float32Array(u.buffer.slice(u.byteOffset, u.byteOffset + u.length)), n = f.length / 2; out[p] = [Float64Array.from(f.subarray(0, n)), Float64Array.from(f.subarray(n))]; process.stdout.write(p + ' '); }
  await b.close(); srv.close(); console.log(); return { parts: out, bpm: info.bpm, bars: Object.fromEntries(meta) };
}
module.exports = { loudness, master, limit, biquad, hardParts, raw, ff, RATE, LEAD };
if (require.main === module) (async () => {
  const key = process.argv[2], S = SONGS_PRESSED[key], only = arg('only') ? arg('only').split(',') : null; if (!S) throw new Error('no such song: ' + key + ' (' + Object.keys(SONGS_PRESSED).join(', ') + ')');
  const R = await S.render({ hardParts, only }), M = master(R.parts, S.want, S.tone), dir = path.join(ROOT, 'app', 'music', key), wav = arg('wav'); fs.mkdirSync(dir, { recursive: true }); if (wav) fs.mkdirSync(wav, { recursive: true }); let bytes = 0;
  for (const p in M.out) { const L = loudness(M.out[p]), f = path.join(dir, p + '.mp3'), pcm = raw(M.out[p]); ff(['-y', '-f', 'f32le', '-ar', String(RATE), '-ac', '2', '-i', '-', '-c:a', 'libmp3lame', '-q:a', String(S.quality || 3), '-map_metadata', '-1', f], pcm); if (wav) ff(['-y', '-f', 'f32le', '-ar', String(RATE), '-ac', '2', '-i', '-', '-c:a', 'pcm_s16le', path.join(wav, key + '_' + p + '.wav')], pcm); const k = fs.statSync(f).size; bytes += k; console.log(p.padEnd(8), (R.bars[p] + ' bars').padEnd(8), (M.out[p][0].length / RATE).toFixed(1) + ' s', L.lufs.toFixed(1) + ' LUFS', 'peak ' + L.peak.toFixed(1), Math.round(k / 1024) + ' KB'); }
  console.log(`${key}: ${R.bpm} bpm, gain ${(20 * Math.log10(M.gain)).toFixed(1)} dB, ${(bytes / 1048576).toFixed(2)} MB; bars ${JSON.stringify(R.bars)}`);
})().catch(e => { console.error(e); process.exit(1); });
