// Clips (ROADMAP M5-SOC-01): the last seconds of a replay as a film with sound, or as a GIF. Wide, tall or square: while it is made the game is drawn at the size of the clip, so nothing is cut off and nothing is blurred.
//   The film is recorded while it plays (MediaRecorder: MP4 where the browser can, else WebM). The GIF is made picture by picture, as fast as the device can, 30 a second, never more and never less (src/ui/gif.js).

import { MUSIC, soundTap } from '../audio/sound.js';
import { filmSizeTo, scenery } from '../render/view.js';
import { render } from '../render/frame.js';
import { btn } from './screens.js';
import { gifColors, gifIndex, gifMaker } from './gif.js';
import { $, canvas, cycle, isTouch, show } from './page.js';
import { cinema, PRESENT } from './now.js';
import { cinemaSeek, freshPicture, refreshCinema } from './cinema.js';
import { update } from './flow.js';
import { overT } from './ending.js';

const CLIP_SECS = [5, 10, 15], CLIP_LOOKS = 12, CLIP_BUDGET = 40, CLIP_TAIL = 60;   // seconds to choose from; pictures the colours of a GIF are taken from; ms of work per picture of the screen; updates after the last blow, when the clip goes to the very end
const CLIP_SHAPES = { wide: ['Wide', { w: 2560 / 3, h: 480, dpr: 1.5 }, { w: 640, h: 360, dpr: 0.75 }], tall: ['Tall', { w: 432, h: 768, dpr: 5 / 3 }, { w: 405, h: 720, dpr: 2 / 3 }], square: ['Square', { w: 540, h: 540, dpr: 16 / 9 }, { w: 480, h: 480, dpr: 0.75 }] };   // [name, as a film: 1280 x 720, 720 x 1280, 960 x 960; as a GIF: 480 x 270, 270 x 480, 360 x 360]
export const clip = { phase: '', kind: 'film', secs: 10, shape: 'wide', from: 0, to: 0, tail: 0, n: 0, of: 0, file: null, note: '' };   // (exact name) phase: '' none, 'ask', 'seek' (winding back), 'look' (a GIF: which colours), 'film', 'ready'
export const CLIP_ITEMS = ['d-c-film', 'd-c-gif', 'd-c-secs', 'd-c-shape', 'd-c-save', 'd-c-share', 'd-c-stop'];
export function clipHtml() { return '<div id="d-clip" class="hidden"><b id="d-c-note"></b>' + btn('d-c-secs', '10 s') + btn('d-c-shape', 'Wide') + btn('d-c-film', 'Film with sound') + btn('d-c-gif', 'GIF') + btn('d-c-save', 'Save') + btn('d-c-share', 'Share') + btn('d-c-stop', 'Back') + '</div>'; }
const canFilm = () => typeof MediaRecorder === 'function' && !!canvas.captureStream, fileType = () => ['video/mp4;codecs=avc1.4D401F,mp4a.40.2', 'video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'].find(t => MediaRecorder.isTypeSupported(t)) || '';
let work = null;   // what the running clip needs: the sheet both layers are drawn on, the recorder or the GIF

export function openClip() {   // (exact name) from the bar under a replay: it stands still while you choose. What you get is what came before this moment
  if (!cinema.on || cinema.rec.live || clip.phase) return; cinema.paused = true; Object.assign(clip, { phase: 'ask', file: null, note: '' }); refreshClip();
}
export function closeClip() {   // (exact name) out of it, whatever is going on
  if (!clip.phase) return; const at = clip.to, busy = clip.phase !== 'ask' && clip.phase !== 'ready'; dropWork(); clip.phase = ''; clip.file = null; if (cinema.on) { cinema.paused = true; if (busy) cinemaSeek(at); } refreshClip(); refreshCinema();
}
function dropWork() { const W = work; work = null; PRESENT.mute = false; filmSizeTo(null); if (!W) return; if (W.rec && W.rec.state !== 'inactive') { W.rec.onstop = null; W.rec.stop(); } if (W.tap) W.tap.end(); if (W.stream) W.stream.getTracks().forEach(t => t.stop()); }
export function startClip(kind) {   // (exact name) kind = 'film' | 'gif'
  if (clip.phase !== 'ask' && clip.phase !== 'ready') return; const len = cinema.rec.len, n = clip.secs * 60, to = clip.phase === 'ready' ? clip.to : Math.max(Math.min(n, len), Math.min(len, Math.round(cinema.t))); const tail = to >= len ? CLIP_TAIL : 0; Object.assign(clip, { kind, to, tail, from: Math.max(0, to + tail - n), n: 0, phase: 'seek', file: null, note: '' }); clip.of = Math.round((to + tail - clip.from) / 2);
  const size = CLIP_SHAPES[clip.shape][kind === 'gif' ? 2 : 1]; filmSizeTo(size); const c = document.createElement('canvas'), w = canvas.width, h = canvas.height; c.width = w; c.height = h; work = { c, g: c.getContext('2d', { willReadFrequently: kind === 'gif' }), w, h }; PRESENT.mute = true; cinema.speed = 1; cinemaSeek(clip.from); refreshClip();
}
function sheet() { const { g, w, h } = work; g.fillStyle = '#0b0e22'; g.fillRect(0, 0, w, h); if (scenery.shown) g.drawImage($('bg'), 0, 0, w, h); g.drawImage(canvas, 0, 0, w, h); }   // both layers on one sheet, right after they have been drawn
export function clipTurn() {   // (exact name) once per picture, before the updates of the replay, when it is not winding: true = no ordinary update
  if (clip.phase === 'ask' || clip.phase === 'ready') return true;
  if (clip.phase === 'seek') { if (clip.kind === 'film') { startFilm(); return false; } Object.assign(work, { colors: gifColors(), dots: new Uint8Array(work.w * work.h), gif: null }); clip.phase = 'look'; }
  if (clip.kind === 'film') { if (cinema.over || (cinema.t >= clip.to && (!clip.tail || overT >= clip.tail))) endFilm(); return false; }
  const t0 = performance.now(); while (clip.phase !== 'ready' && performance.now() - t0 < CLIP_BUDGET) gifStep(); refreshClip(); return true;
}
// ---- the GIF: once through for the colours, once more for the pictures
function gifStep() {
  const look = clip.phase === 'look', due = !look || clip.n % Math.max(1, Math.floor(clip.of / CLIP_LOOKS)) === 0; cinema.paused = false; update(); update(); cinema.paused = true; clip.n++;
  if (due) { render(); sheet(); const P = work.g.getImageData(0, 0, work.w, work.h).data; if (look) work.colors.see(P); else work.gif.add(work.index(P, work.dots), clip.n % 3 === 0 ? 4 : 3); }   // 3, 3 and 4 hundredths: thirty a second
  if (clip.n < clip.of) return; clip.n = 0; if (look) { const pal = work.colors.palette(128); work.index = gifIndex(pal, work.w); work.gif = gifMaker(work.w, work.h, pal); clip.phase = 'film'; cinemaSeek(clip.from); windOn(); return; }
  const B = work.gif.end(); ready(new Blob([B], { type: 'image/gif' }), 'gif');
}
function windOn() { PRESENT.on = false; while (cinema.t < cinema.goal) update(); PRESENT.on = true; cinema.goal = -1; freshPicture(); }
// ---- the film
function startFilm() {
  clip.phase = 'film'; PRESENT.mute = false; const S = work.stream = work.c.captureStream(30), tap = work.tap = soundTap(), type = fileType(), parts = []; if (tap) tap.stream.getAudioTracks().forEach(t => S.addTrack(t)); sheet();
  const R = work.rec = new MediaRecorder(S, Object.assign({ videoBitsPerSecond: 9e6, audioBitsPerSecond: 160000 }, type ? { mimeType: type } : {})); R.ondataavailable = e => { if (e.data && e.data.size) parts.push(e.data); }; R.onstop = () => { const t = (R.mimeType || type).split(';')[0] || 'video/webm'; ready(new Blob(parts, { type: t }), t === 'video/mp4' ? 'mp4' : 'webm'); }; R.start(); cinema.paused = false; refreshClip();
}
function endFilm() { const R = work && work.rec; if (R && R.state === 'recording') { cinema.paused = true; PRESENT.mute = true; MUSIC.rest(); setTimeout(() => { if (R.state === 'recording') R.stop(); }, 120); } }
export function clipShot() { if (clip.phase !== 'film' || clip.kind !== 'film' || !work) return; sheet(); clip.n = Math.round((cinema.t - clip.from + (clip.tail ? overT : 0)) / 2); refreshClip(); }   // (exact name) after every picture of the game
function ready(blob, ext) {
  const d = new Date(), two = n => String(n).padStart(2, '0'); clip.file = { blob, name: `stick-melee-${cinema.rec.who.map(w => w.f).slice(0, 2).join('-')}-${two(d.getHours())}${two(d.getMinutes())}${two(d.getSeconds())}.${ext}` }; const W = work; if (W) W.rec = null; dropWork(); clip.phase = 'ready'; cinema.paused = true; clip.note = `${ext === 'gif' ? 'GIF' : 'Film'}, ${Math.round(clip.of / 30)} s, ${(blob.size / 1e6).toFixed(1)} MB`; refreshClip();
}
export function saveClip() { if (!clip.file) return; const url = URL.createObjectURL(clip.file.blob), a = document.createElement('a'); a.href = url; a.download = clip.file.name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 5000); clip.note = 'Saved as ' + clip.file.name; refreshClip(); }   // (exact names)
function clipFile() { return clip.file && typeof File === 'function' ? new File([clip.file.blob], clip.file.name, { type: clip.file.blob.type }) : null; }
const canShare = () => { const f = clipFile(); try { return !!(f && navigator.canShare && navigator.canShare({ files: [f] })); } catch (e) { return false; } };
export function shareClip() { const f = clipFile(); if (f && canShare()) navigator.share({ files: [f], title: 'Stick Melee' }).catch(() => {}); }
export function refreshClip() {
  const T = (id, t) => { const e = $(id); if (e && e.textContent !== t) e.textContent = t; }, P = clip.phase, on = P !== '', busy = on && P !== 'ask' && P !== 'ready'; ['d-line', 'd-row', 'd-note'].forEach(id => show(id, !on)); show('d-clip', on); if (!on) return;
  T('d-c-secs', clip.secs + ' s'); T('d-c-shape', CLIP_SHAPES[clip.shape][0]); ['d-c-secs', 'd-c-shape', 'd-c-gif'].forEach(id => show(id, !busy)); show('d-c-film', !busy && canFilm()); show('d-c-save', P === 'ready'); show('d-c-share', P === 'ready' && isTouch && canShare()); T('d-c-stop', busy ? 'Stop' : 'Back');
  const share = clip.of ? Math.round(100 * clip.n / clip.of) : 0; T('d-c-note', P === 'ask' ? 'The last seconds up to here:' : P === 'seek' ? 'Winding back ...' : P === 'look' ? 'Mixing the colours ' + share + '%' : P === 'film' ? (clip.kind === 'gif' ? 'Drawing ' + share + '%' : 'Filming, ' + Math.max(0, Math.ceil((clip.of - clip.n) / 30)) + ' s to go') : clip.note);
}
export function clipSecs() { clip.secs = cycle(CLIP_SECS, clip.secs); refreshClip(); }   // (exact names)
export function clipShape() { clip.shape = cycle(Object.keys(CLIP_SHAPES), clip.shape); refreshClip(); }
