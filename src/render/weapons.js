// What the seventeen fighters of owner decision 47 hold in their hands (ROADMAP M2-FTR-MORE), along the weapon's own line: 0 = the near hand, L = the tip, B = the back end (below 0). part(points, colour, [points, lit colour]) inks a piece.
export function moreWeapons(c, style, L, B, part, F) {
  const wave = Math.sin((F.t || 0) * 0.2) * 1.6;
  if (style === 'mop') {
    part([[B, -2.2], [L - 16, -2.2], [L - 16, 2.2], [B, 2.2]], '#b98350', [[[B, -2.2], [L - 16, -2.2], [L - 16, -0.4], [B, -0.4]], '#e0b27a']); part([[L - 20, -5], [L - 12, -6.4], [L - 12, 6.4], [L - 20, 5]], F.cl.workShade, [[[L - 19, -4.2], [L - 13, -5.2], [L - 13, 0], [L - 19, 0]], F.cl.work]);
    part([[L - 12, -7], [L + 3, -10 + wave], [L + 7, -5], [L + 4, -3], [L + 9, 0 + wave], [L + 4, 3], [L + 7, 7], [L + 1, 10 + wave], [L - 12, 7]], '#c3cbd9', [[[L - 11, -5.4], [L + 2, -8 + wave], [L + 2, -4], [L + 5, -0.6 + wave], [L - 11, 0.4]], '#ffffff']); if (!F.sil) { c.strokeStyle = '#8f98b8'; c.lineWidth = 1.2; c.beginPath(); for (const y of [-3.4, 0, 3.4]) { c.moveTo(L - 11, y * 1.3); c.lineTo(L + 3, y * 1.9 + wave * 0.5); } c.stroke(); } return true;
  }
  if (style === 'pen') {
    part([[B, -4.6], [B + 5, -5.4], [L * 0.62, -5.4], [L * 0.62, 5.4], [B + 5, 5.4], [B, 4.6]], F.far, [[[B + 1, -3.6], [L * 0.6, -4], [L * 0.6, -0.4], [B + 1, -0.4]], F.col]); part([[L * 0.62, -5.4], [L * 0.8, -3.4], [L * 0.8, 3.4], [L * 0.62, 5.4]], '#e6ebf7', [[[L * 0.63, -4], [L * 0.79, -2.4], [L * 0.79, 0], [L * 0.63, 0]], '#ffffff']); part([[L * 0.8, -2.6], [L, -1.2], [L, 1.6], [L * 0.8, 2.6]], '#14162a');
    part([[L * 0.1, -5.6], [L * 0.4, -5.6], [L * 0.4, 5.6], [L * 0.1, 5.6]], F.cl.paperShade, [[[L * 0.12, -4.6], [L * 0.38, -4.6], [L * 0.38, 0], [L * 0.12, 0]], F.cl.paper]); return true;
  }
  if (style === 'pick') {
    part([[B, -2.4], [L - 2, -2.4], [L - 2, 2.4], [B, 2.4]], '#8a5a34', [[[B, -2.4], [L - 2, -2.4], [L - 2, -0.4], [B, -0.4]], '#c08a54']); part([[L - 7, -4], [L - 1, -4], [L + 1, -12], [L - 4, -25], [L - 9, -13]], '#77809f', [[[L - 6, -4], [L - 2, -5], [L - 1, -12], [L - 4, -20]], '#e6ebf7']); part([[L - 7, 4], [L - 1, 4], [L + 1, 12], [L - 4, 25], [L - 9, 13]], '#5c6688', [[[L - 5, 5], [L - 2, 5], [L - 1, 12], [L - 4, 19]], '#aab4d0']); part([[L - 9, -4.6], [L + 1, -4.6], [L + 1, 4.6], [L - 9, 4.6]], '#4b5164'); return true;
  }
  if (style === 'brolly') {
    part([[-14, 1], [-15, 6], [-10, 8.6], [-6, 5], [-7, 2], [-10, 4], [-11, 1.4], [L, 1.4], [L, -1.4], [-11, -1.4]], '#6e452a', [[[-10, -1.4], [6, -1.4], [6, 0], [-10, 0]], '#b98350']); if (F.open) { const X = L * 0.5, R = 35, dome = k => { const P = []; for (let i = 0; i <= 14; i++) { const a = (i / 14 - 0.5) * Math.PI; P.push([X + Math.cos(a) * R * 0.86 * k, Math.sin(a) * R * k]); } for (let i = 24; i >= 0; i--) { const v = (i / 24 - 0.5) * 2, u = (i % 6) / 6; P.push([X + Math.sin(u * Math.PI) * 7 * k, v * R * k]); } return P; }; part(dome(1), F.far, [dome(0.84).map(([x, y]) => [x + 1.4, y - 2.4]), F.col]); if (!F.sil) { c.strokeStyle = F.ink; c.lineWidth = 1.4; c.beginPath(); for (const v of [-0.5, 0, 0.5]) { c.moveTo(X + R * 0.86, 0); c.quadraticCurveTo(X + R * 0.7, v * R * 0.9, X + 1, v * R); } c.stroke(); } part([[X + R * 0.84, -1.6], [L + 8, 0], [X + R * 0.84, 1.6]], '#d5dcec'); return true; }
    part([[9, -2.2], [L * 0.42, -6], [L - 10, -2.6], [L - 10, 2.6], [L * 0.42, 6], [9, 2.2]], F.far, [[[11, -1.6], [L * 0.42, -4.6], [L - 12, -1.8], [L - 12, 0], [11, 0]], F.col]); part([[9, -4], [13, -4], [13, 4], [9, 4]], F.cl.coatRed); part([[L - 10, -1.6], [L, 0], [L - 10, 1.6]], '#d5dcec'); return true;
  }
  return false;
}
