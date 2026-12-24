// What a win has just opened, in the picture beside the results (M3-UNL-01, owner decision 42: fighters and stages are won in Adventure): an outline in front of turning rays, then it steps into the light.
// Everything is worked out from t, the updates since the match ended; index.html draws the figure between the two halves.
export const GIFT_AT = 112;   // when it shows itself
export function giftOf(L) { return L.find(u => u.kind === 'fighter') || L.find(u => u.kind === 'stage') || null; }   // of everything that has opened, what the picture shows; hats and trails are only named
export function giftWords(u) { return u.kind !== 'fighter' ? 'New stage: ' + u.name : u.id === 'twins' ? 'The Twins join you!' : u.name + ' joins you!'; }   // what the announcer says; the headline is the same in capitals
export function drawGiftBack(c, W, H, t, calm) {   // the rays; dim and close while it is an outline
  const on = t - GIFT_AT, open = on < 0 ? 0 : 1 - (1 - Math.min(1, on / 26)) ** 3, r = W * (0.36 + 0.14 * open), turn = calm ? 0.1 : t * 0.006; c.save(); c.translate(W / 2, H * 0.5);
  const g = c.createRadialGradient(0, 0, W * 0.05, 0, 0, r); g.addColorStop(0, `rgba(255, 210, 63, ${0.28 + 0.52 * open})`); g.addColorStop(0.6, `rgba(255, 140, 46, ${0.14 + 0.3 * open})`); g.addColorStop(1, 'rgba(255, 90, 46, 0)'); c.fillStyle = g;
  c.beginPath(); for (let i = 0; i < 14; i++) { const a = turn + i * Math.PI / 7, w = 0.13 + 0.03 * Math.sin(i * 2.4); c.moveTo(0, 0); c.lineTo(Math.cos(a - w) * r, Math.sin(a - w) * r); c.lineTo(Math.cos(a + w) * r, Math.sin(a + w) * r); c.closePath(); } c.fill();
  c.globalAlpha = 0.5; c.beginPath(); c.arc(0, 0, r * 0.62, 0, 7); c.fill(); c.restore();
}
export function drawGiftCard(c, W, H, t, pic, face) {   // a stage: a photograph that lies in the light; pic = its picture (320 x 180) or null
  const on = t >= GIFT_AT, k = on ? 1 + 0.12 * Math.max(0, 1 - (t - GIFT_AT) / 12) : 1, w = W * 0.78 * k, h = w * 9 / 16, b = W * 0.024; c.save(); c.translate(W / 2, H * 0.5); c.rotate(-0.06); c.fillStyle = 'rgba(8, 10, 28, 0.55)'; c.fillRect(-w / 2 - b + 5, -h / 2 - b + 8, w + 2 * b, h + 3.4 * b);
  c.fillStyle = '#fff'; c.fillRect(-w / 2 - b, -h / 2 - b, w + 2 * b, h + 3.4 * b); c.fillStyle = '#141a3c'; c.fillRect(-w / 2, -h / 2, w, h); if (on && pic) c.drawImage(pic, -w / 2, -h / 2, w, h); else if (!on) { c.fillStyle = '#ffd23f'; c.font = '800 ' + Math.round(h * 0.6) + 'px ' + face; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', 0, h * 0.03); } c.restore();
}
export function drawGiftBurst(c, W, H, t, calm) {   // in front of it, at the moment it shows: light, a ring, splinters
  const u = t - GIFT_AT; if (u < 0 || u > 60) return; c.save(); c.translate(W / 2, H * 0.5);
  if (!calm && u < 12) { c.globalAlpha = 0.85 * (1 - u / 12); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, W * 0.47, 0, 7); c.fill(); } if (u < 24) { c.globalAlpha = 1 - u / 24; c.strokeStyle = '#ffe9a3'; c.lineWidth = W * 0.02 * (1 - u / 24) + 1; c.beginPath(); c.arc(0, 0, W * (0.16 + 0.31 * (1 - (1 - u / 24) ** 2)), 0, 7); c.stroke(); }
  for (let i = 0; i < 26; i++) { const a = i * 2.39996, v = W * (0.007 + 0.0035 * ((i * 7) % 5) / 4), x = Math.cos(a) * v * u * (1 - u / 170), y = Math.sin(a) * v * u * (1 - u / 170) + W * 0.00006 * u * u, s = W * (0.012 + 0.006 * (i % 3)); c.globalAlpha = Math.max(0, 1 - u / 60); c.fillStyle = ['#ffd23f', '#2de2ff', '#ff5a4f', '#8ff0c0', '#fff'][i % 5]; c.save(); c.translate(x, y); c.rotate(a + u * 0.12 * (i % 2 ? 1 : -1)); c.fillRect(-s, -s / 2.4, s * 2, s / 1.2); c.restore(); } c.restore();
}
