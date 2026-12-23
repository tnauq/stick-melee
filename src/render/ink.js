// The pen every fighter is drawn with: outline, flat colour, a lit side; eyes and mouths. Used by src/render/fighters.js and by the looks that have a file of their own (golem.js ...).
// One flat colour; F.grow = how far it reaches past the drawing (the player's outline around an alternate outfit).
export function fiSil(c, F) { c.fillStyle = F.sil; c.fill(); if (F.grow) { c.strokeStyle = F.sil; c.lineWidth = F.grow * 2; c.stroke(); } }
// A limb through 3 points with its own width at each: one path of 3 circles and 2 tapered bars, all wound the same way.
export function fiLimb(c, p, w, dx = 0, dy = 0) {
  c.beginPath();
  for (let i = 0; i < p.length; i++) { const r = w[i] / 2, x = p[i][0] + dx, y = p[i][1] + dy; c.moveTo(x + r, y); c.arc(x, y, r, 0, Math.PI * 2);
    if (i) { const a = p[i - 1], X = a[0] + dx, Y = a[1] + dy, l = Math.hypot(x - X, y - Y) || 1, nx = -(y - Y) / l, ny = (x - X) / l, q = w[i - 1] / 2; c.moveTo(X + nx * q, Y + ny * q); c.lineTo(X - nx * q, Y - ny * q); c.lineTo(x - nx * r, y - ny * r); c.lineTo(x + nx * r, y + ny * r); c.closePath(); } }
}
export function fiPoly(c, pts) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); }
// Ink line first, then the flat colour, then the lit side as a thinner copy pushed towards the light.
export function fiInked(c, F, path, fill, lit, w = 3) {
  path(0, 0, 1); if (F.sil) { fiSil(c, F); return; }
  c.strokeStyle = F.ink; c.lineWidth = w; c.stroke(); c.fillStyle = fill; c.fill(); if (lit) { path(F.rimX * 0.9, F.rimY * 0.9, 0.56); c.fillStyle = lit; c.fill(); }
}
export function fiPart(c, F, pts, fill, w = 3) { fiPoly(c, pts); if (F.sil) { fiSil(c, F); return; } c.strokeStyle = F.ink; c.lineWidth = w; c.stroke(); c.fillStyle = fill; c.fill(); }   // a flat inked piece that belongs to the outline
export function fiEyes(c, F, x, y, s) {   // two slanted eyes in a 3/4 view; the mood sets lids, brows and pupils
  const m = F.mood, hurt = m === 'hurt' || m === 'out', wide = m === 'fierce' ? 1.12 : m === 'charge' ? 0.62 : m === 'calm' ? 0.94 : 1;
  for (const [ex, k] of [[x - 4.7 * s, 0.94], [x + 4.4 * s, 1]]) {
    if (m === 'blink') { c.strokeStyle = F.ink; c.lineWidth = 2 * s; c.beginPath(); c.moveTo(ex - 3 * s, y + 1); c.lineTo(ex + 3 * s, y + 1); c.stroke(); continue; }
    if (hurt) { c.strokeStyle = '#fff'; c.lineWidth = 4.6 * s; const d = ex < x ? 1 : -1, z = () => { c.beginPath(); c.moveTo(ex - 3 * s * d, y - 3.4 * s); c.lineTo(ex + 2.6 * s * d, y); c.lineTo(ex - 3 * s * d, y + 3.4 * s); c.stroke(); }; c.strokeStyle = F.ink; z(); c.lineWidth = 2 * s; c.strokeStyle = '#fff'; z(); continue; }
    const h = 5.4 * wide * s, w = 3.7 * k * s, tilt = ex < x ? 1 : -1; fiPoly(c, [[ex - w, y - h * (tilt > 0 ? 0.92 : 0.3)], [ex + w, y - h * (tilt > 0 ? 0.3 : 0.92)], [ex + w * 0.86, y + h * 0.72], [ex - w * 0.86, y + h * 0.72]]);
    c.lineWidth = 1.8 * s; c.strokeStyle = F.ink; c.stroke(); c.fillStyle = '#fff'; c.fill(); c.fillStyle = F.ink; c.beginPath(); c.ellipse(ex + 0.9 * s, y + 0.5 * s, 1.55 * s, 2.5 * wide * s, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(ex + 1.5 * s, y - 0.8 * s, 0.75 * s, 0, Math.PI * 2); c.fill();
  }
  if (!hurt) { const b = m === 'fierce' || m === 'charge' ? 3.4 : 1.5; c.strokeStyle = F.ink; c.lineWidth = 2.6 * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 9 * s, y - (6.6 + (m === 'calm' ? 0.4 : 0)) * s); c.lineTo(x - 1.4 * s, y - (6.6 - b) * s); c.moveTo(x + 1.2 * s, y - (6.6 - b) * s); c.lineTo(x + 8.6 * s, y - 6.8 * s); c.stroke(); }
}
export function fiMouth(c, F, x, y, s) {
  c.strokeStyle = F.ink; c.lineWidth = 1.8 * s;
  if (F.mood === 'fierce') { fiPoly(c, [[x - 3.6 * s, y - 1.6 * s], [x + 4.4 * s, y - 2.2 * s], [x + 2.8 * s, y + 3 * s], [x - 2 * s, y + 2.8 * s]]); c.stroke(); c.fillStyle = '#7c1022'; c.fill(); c.fillStyle = '#fff'; c.fillRect(x - 2.8 * s, y - 1.9 * s, 6.2 * s, 1.5 * s); }
  else if (F.mood === 'hurt' || F.mood === 'charge' || F.mood === 'out') { c.beginPath(); c.rect(x - 3.6 * s, y - 1.4 * s, 7.4 * s, 3 * s); c.stroke(); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 0.9; c.beginPath(); for (const k of [-1.2, 1.2]) { c.moveTo(x + k * s, y - 1.4 * s); c.lineTo(x + k * s, y + 1.6 * s); } c.stroke(); }
  else { c.beginPath(); c.moveTo(x - 2 * s, y + 0.8); c.lineTo(x + 3 * s, y); c.stroke(); }
}
