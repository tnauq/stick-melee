import { wordAt, SHOOT } from '../modes/shoot.js';
// The picture of the credits (src/modes/shoot.js): stars that fly past, the names, what is left of them, the sight and the two barrels.
export function drawShoot(c, S, W, H, face, calm) {
  const a = W / H, X = x => W / 2 + x * H / 2, Y = y => H / 2 + y * H / 2, g = c.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.max(W, H) * 0.7);
  c.save(); if (g) { g.addColorStop(0, '#1b1f4e'); g.addColorStop(1, '#070816'); } c.fillStyle = g || '#070816'; c.fillRect(0, 0, W, H); c.lineCap = 'round';
  for (let i = 0; i < 150; i++) { const h = v => { const q = Math.sin(i * 91.7 + v * 47.3) * 9157.31; return q - Math.floor(q); }, s = h(1) * 6.283, z = 1 - ((h(2) + S.t * 0.0035) % 1), r = (0.1 + h(3) * 1.1) / Math.max(0.05, z), l = calm ? 0.004 : 0.03 / Math.max(0.08, z); if (r > a * 1.4) continue; c.globalAlpha = Math.min(1, (1 - z) * 1.6); c.strokeStyle = i % 7 ? '#8fa2ff' : '#ffd23f'; c.lineWidth = Math.max(1, H * 0.0028 / Math.max(0.2, z)); c.beginPath(); c.moveTo(X(Math.cos(s) * r), Y(Math.sin(s) * r)); c.lineTo(X(Math.cos(s) * (r + l)), Y(Math.sin(s) * (r + l))); c.stroke(); }
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  for (const w of S.words.slice().reverse()) {   // the farthest first
    const q = wordAt(w, w.hit || S.t, a); if (!q) continue; const col = w.worth >= 5 ? '#ffd23f' : w.worth >= 2 ? '#7fe0ff' : '#ffffff', px = SHOOT.size * q.k * H / 2, n = S.t - w.hit; if (w.hit && n > 40) continue;
    c.font = `800 ${px.toFixed(1)}px ${face}`; if (!w.hit) { c.globalAlpha = Math.min(1, (S.t - w.at) / 24, (w.at + SHOOT.fly - S.t) / 12); c.strokeStyle = '#0b0e22'; c.lineWidth = px * 0.2; c.strokeText(w.text, X(q.x), Y(q.y)); c.fillStyle = col; c.fillText(w.text, X(q.x), Y(q.y)); continue; }
    c.globalAlpha = 1 - n / 40; c.fillStyle = '#ff8a3c'; const L = Array.from(w.text), step = 2 * q.w / L.length; L.forEach((ch, i) => { const s = i * 2.1 + w.at, x = q.x - q.w + step * (i + 0.5); c.save(); c.translate(X(x + Math.cos(s) * n * 0.009), Y(q.y + Math.sin(s) * n * 0.009 + n * n * 0.00022)); c.rotate(Math.sin(s) * n * 0.09); c.fillText(ch, 0, 0); c.restore(); });
    if (n < 10) { c.globalAlpha = (1 - n / 10) * (calm ? 0.35 : 0.8); c.strokeStyle = '#fff'; c.lineWidth = px * 0.16; c.beginPath(); c.arc(X(q.x), Y(q.y), px * (0.5 + n * 0.22), 0, 6.283); c.stroke(); }
    c.globalAlpha = 1 - n / 40; c.fillStyle = '#ffd23f'; c.font = `800 ${(H * 0.045).toFixed(1)}px ${face}`; c.fillText('+' + w.worth, X(q.x), Y(q.y) - px * 0.7 - n * H * 0.0012);
  }
  c.globalAlpha = 1; for (const f of S.fire) { const n = S.t - f.t, u = n / 12; c.globalAlpha = 1 - u; c.strokeStyle = '#7fffd0'; c.lineWidth = H * 0.008 * (1 - u) + 1; const x0 = W / 2 + f.side * W * 0.3, k = Math.min(1, n / 5); c.beginPath(); c.moveTo(x0 + (X(f.x) - x0) * Math.max(0, k - 0.45), H + (Y(f.y) - H) * Math.max(0, k - 0.45)); c.lineTo(x0 + (X(f.x) - x0) * k, H + (Y(f.y) - H) * k); c.stroke(); }
  const r = H * 0.036, x = X(S.x), y = Y(S.y); c.globalAlpha = 1; for (const [col, w] of [['#0b0e22', H * 0.011], ['#ff5a5a', H * 0.0055]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(x, y, r, 0, 6.283); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { c.moveTo(x + dx * r * 0.6, y + dy * r * 0.6); c.lineTo(x + dx * r * 1.6, y + dy * r * 1.6); } c.stroke(); }
  c.restore();
}
