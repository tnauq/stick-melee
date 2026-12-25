// The plates, the clock and the bars over a match.
import { Math } from '../sim/exact.js';
import { HUD_FACE } from '../data/hud.js';
import { points } from '../sim/rules.js';
import { frame, gameMode, lineup, matchFrames, partnerOf, rules, settings, slotOf, solo, suddenDeathOn } from '../sim/world.js';
import { soloApi } from '../sim/match.js';
import { INK } from './fighters.js';
import { slotShape, tint } from './figure.js';
import { fxRandom } from './effects.js';
import { cssH, cssW, ctx } from '../ui/page.js';
import { sideColor, slotName, stranger } from '../ui/flow.js';

function pctColor(pct) {
  const f = Math.min(1, pct / 150);
  const r = 255, g = Math.round(255 - 200 * f), b = Math.round(255 - 255 * Math.min(1, f * 2));
  return `rgb(${r},${g},${b})`;
}
export function hudScale() { const k = settings.hudSize; return Number.isInteger(k) && k >= 80 && k <= 130 ? k / 100 : 1; }   // M3-HUD-01d (exact name)
export function hudPanelAt(p, q) { const k = hudScale(); if (k === 1) { drawHudPanel(p, q.x, q.y, q.w); return; } ctx.save(); ctx.translate(q.x, q.y); ctx.scale(k, k); drawHudPanel(p, 0, 0, q.w); ctx.restore(); }   // M3-HUD-01d (exact name): a plate k times its size, anchored at its top centre
export function hudPlace(L) { if (settings.hudPos !== 'bottom') return L; const ht = (cssH < 460 || cssW < 520 ? 58 : 72) * hudScale(); return L.map(q => Object.assign({}, q, { y: cssH - q.y - ht })); }   // M3-HUD-01c (exact name): settings.hudPos 'bottom' mirrors hudSpots' plates to the bottom edge (a second row goes above the first); absent = the top, as before
export function hudSpots(n) {   // M3-ENG-03 (exact name): the centre, top and half width of each player's plate: two as before; three or four stand two and two beside the clock (each slot keeps its place), or in two rows on a narrow screen; clear of the pause button
  const small = cssH < 460 || cssW < 520, w = small ? 66 : 82;
  if (n <= 2) return [0, 1].map(i => ({ x: cssW * (cssW < 520 ? (i === 0 ? 0.2 : 0.8) : i === 0 ? 0.3 : 0.7), y: 12, w }));
  if (cssW < 520) return [0, 1, 2, 3].slice(0, n).map(i => ({ x: cssW * (i % 2 ? 0.76 : 0.24), y: i < 2 ? 12 : 84, w: 58 }));
  const mid = 52, edge = 16, pitch = Math.min(188, (cssW / 2 - mid - edge) / 2), hw = Math.min(w, pitch / 2 - 5);
  return [-1.5, -0.5, 0.5, 1.5].slice(0, n).map(k => ({ x: cssW / 2 + Math.sign(k) * (mid + pitch * Math.abs(k)), y: 12, w: hw }));
}
function drawHudPanel(p, cx, top, wide) {
  const sh = p.hudShake > 0 ? (fxRandom() - 0.5) * p.hudShake * 0.8 : 0;
  ctx.save();
  ctx.textAlign = 'center';
  const small = cssH < 460 || cssW < 520, hw = wide || (small ? 66 : 82), ht = small ? 58 : 72, k = 9;   // a dark slanted plate: readable in front of any stage
  ctx.fillStyle = 'rgba(11, 14, 34, 0.72)'; ctx.beginPath(); ctx.moveTo(cx - hw + k, top - 6); ctx.lineTo(cx + hw + k, top - 6); ctx.lineTo(cx + hw - k, top + ht); ctx.lineTo(cx - hw - k, top + ht); ctx.closePath(); ctx.fill();
  if (lineup && p.stocks <= 0) ctx.globalAlpha = 0.55;
  ctx.fillStyle = sideColor(p); ctx.beginPath(); ctx.moveTo(cx - hw + k, top - 6); ctx.lineTo(cx - hw + k + 5, top - 6); ctx.lineTo(cx - hw - k + 5, top + ht); ctx.lineTo(cx - hw - k, top + ht); ctx.closePath(); ctx.fill();
  ctx.font = '700 13px ' + HUD_FACE; ctx.fillStyle = tint(sideColor(p), lineup ? 0.35 : 0); const tag = (slotOf(p).idle ? '' : slotName(p) + ' ') + (stranger(p) ? '???' : p.s.name.toUpperCase()), long = ctx.measureText(tag).width / (2 * wide - (lineup ? 36 : 22)); if (long > 1) ctx.font = '700 ' + (13 / long).toFixed(1) + 'px ' + HUD_FACE; ctx.fillText(tag, cx + (lineup ? 7 : 0), top + 10, hw * 2 - (lineup ? 32 : 14));
  if (lineup) { slotShape(p.id, cx - Math.min(hw - 12, (ctx.measureText(tag) || { width: tag.length * 7 }).width / 2 + 6), top + 5.5, 4.6); ctx.fill(); }
  ctx.font = '800 ' + (small ? 32 : 40) + 'px ' + HUD_FACE; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.strokeStyle = '#0b0e22';
  const shown = p.hpShown === undefined ? p.hp : p.hpShown, base = top + (small ? 39 : 47);
  const out = !!lineup && p.stocks <= 0, hpLeft = rules.mode === 'stamina' && gameMode === 'versus' ? Math.max(0, Math.ceil(rules.hp - shown)) : -1, txt = out ? 'OUT' : hpLeft >= 0 ? String(hpLeft) : Math.floor(shown) + '%';
  ctx.strokeText(txt, cx + sh, base + sh); ctx.fillStyle = out ? '#8d93b5' : pctColor(hpLeft >= 0 ? shown / rules.hp * 150 : shown); ctx.fillText(txt, cx + sh, base + sh);
  const n2 = partnerOf(p); if (n2 && !out) { const on = n2.stocks > 0, X = cx + hw - (small ? 23 : 28), Y = top + ht - 5; ctx.font = '800 ' + (small ? 15 : 18) + 'px ' + HUD_FACE; ctx.lineWidth = 3; const t2 = on ? Math.floor(n2.hpShown === undefined ? n2.hp : n2.hpShown) + '%' : '-'; ctx.strokeText(t2, X, Y); ctx.fillStyle = on ? pctColor(n2.hp) : '#8d93b5'; ctx.fillText(t2, X, Y); }   // M2-ENG-04
  ctx.fillStyle = sideColor(p); if (rules.mode === 'time' && gameMode === 'versus' && !suddenDeathOn) { const n = points(p, rules); ctx.font = '700 14px ' + HUD_FACE; ctx.fillStyle = '#fff'; ctx.fillText((n > 0 ? '+' : '') + n, cx, top + ht - 6); }
  else if (solo && !solo.M.event) ; else if (p.stocks > 5) { ctx.beginPath(); ctx.arc(cx - 14 - (n2 ? hw * 0.26 : 0), top + ht - 11, 4.6, 0, Math.PI * 2); ctx.fill(); ctx.font = '700 13px ' + HUD_FACE; ctx.fillText('x' + p.stocks, cx + 6 - (n2 ? hw * 0.26 : 0), top + ht - 6); }
  else for (let i = 0; i < Math.max(0, p.stocks); i++) { ctx.beginPath(); ctx.arc(cx - (n2 ? hw * 0.26 : 0) - (p.stocks - 1) * 8 + i * 16, top + ht - 11, 4.6, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}
function fmtClock(frames) {
  const f = Math.max(0, frames);
  const mm = Math.floor(f / 3600);
  const ss = Math.floor((f % 3600) / 60);
  const cc = Math.floor((f % 60) * 100 / 60);
  return String(mm).padStart(2, '0') + ':' + String(ss).padStart(2, '0') + '.' + String(cc).padStart(2, '0');
}
export function drawSoloHud() {   // (exact name) what counts in the running solo mode, under the pause button
  const [big, small] = solo.M.hud(solo.S, soloApi), k = cssW < 520 ? 0.72 : cssH < 460 ? 0.8 : 1; ctx.save(); ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.strokeStyle = INK;
  ctx.font = '800 ' + Math.round(40 * k) + 'px ' + HUD_FACE; ctx.lineWidth = 7 * k; ctx.strokeText(big, cssW / 2, 44 + 40 * k); ctx.fillStyle = '#fff'; ctx.fillText(big, cssW / 2, 44 + 40 * k);
  ctx.font = '700 ' + Math.round(20 * k) + 'px ' + HUD_FACE; ctx.lineWidth = 5 * k; ctx.strokeText(small, cssW / 2, 44 + 63 * k); ctx.fillStyle = '#ffd23f'; ctx.fillText(small, cssW / 2, 44 + 63 * k); ctx.restore();
  const B = solo.M.bar && solo.M.bar(solo.S); if (B && B.on) drawBossBar(B, k);
}
function drawBossBar(B, k) {   // (exact name) M3-BOSS-01: what is left of the boss, under the clock; the pale part is what the last hits took
  const w = Math.min(cssW * 0.46, 520), h = 15 * k + 3, x = cssW / 2 - w / 2, y = 44 + 58 * k, q = solo.bar === undefined ? (solo.bar = B.k) : (solo.bar += (B.k - solo.bar) * 0.05), sl = h * 0.4, box = (a, b, c) => { ctx.beginPath(); ctx.moveTo(x + a * w + sl, y); ctx.lineTo(x + b * w + sl, y); ctx.lineTo(x + b * w - sl, y + h); ctx.lineTo(x + a * w - sl, y + h); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); };
  ctx.save(); ctx.lineJoin = 'round'; box(-0.008, 1.008, INK); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(); box(0, 1, '#2a2f55'); if (q > B.k) box(B.k, q, '#ffe9b0'); if (B.k > 0) box(0, B.k, B.k > 0.5 ? '#ffb52e' : '#ff5a5a');
  ctx.font = '800 ' + Math.round(17 * k + 2) + 'px ' + HUD_FACE; ctx.textAlign = 'center'; ctx.lineWidth = 5 * k; ctx.strokeText(B.name, cssW / 2, y + h + 20 * k); ctx.fillStyle = '#fff'; ctx.fillText(B.name, cssW / 2, y + h + 20 * k); ctx.restore();
}
export function drawClock() {
  if (!(rules.time > 0) || suddenDeathOn) return;
  const left = Math.max(0, rules.time * 3600 - matchFrames);
  const txt = fmtClock(left);
  const low = left <= 600;
  ctx.save();
  ctx.font = '700 ' + (cssW < 520 ? 17 : 22) + 'px ' + HUD_FACE;
  ctx.textAlign = 'center';
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#000';
  ctx.fillStyle = low ? '#ff3b3b' : '#fff';
  if (low) ctx.globalAlpha = 0.6 + 0.4 * Math.abs(Math.sin(frame * 0.2));
  ctx.strokeText(txt, cssW / 2, 62);
  ctx.fillText(txt, cssW / 2, 62);
  ctx.restore();
}
