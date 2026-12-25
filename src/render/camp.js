// The camp of All-Star, the part of it that belongs to the game: the hearts, the board on the gate, and whoever waits behind it. The clearing itself: src/render/scene-camp.js; what happens there: src/modes/star.js.
import { CAMP } from '../modes/star.js';
import { PLAYER_INIT, setFighter } from '../sim/world.js';
import { updateArms, updateLegs } from '../sim/body.js';
import { INK } from './fighters.js';
import { drawStick, pictureTo, silhouetteTo } from './figure.js';

const HEART_DOTS = ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'];
function campHeart(c, h, t, i) {   // dot by dot, like the one that falls from the sky in a match; one that has just been taken flies up and is gone
  const gone = !h.on, u = gone ? t - h.t : 0; if (gone && (h.t < 0 || u > 22)) return; const y = h.y + Math.sin(t * 0.055 + i * 1.3) * 5 - u * 2.4, k = 4.6 * (1 + 0.05 * Math.sin(t * 0.11 + i)) * (1 + u * 0.03), draw = (g, col) => { c.fillStyle = col; HEART_DOTS.forEach((r, a) => [...r].forEach((q, b) => { if (q === '#') c.fillRect(h.x + (b - 3.5) * k - g, y + (a - 3) * k - g, k + 2 * g, k + 2 * g); })); };
  c.save(); c.globalAlpha = gone ? 1 - u / 22 : 1; draw(3.4, INK); draw(0.2, '#ff3b6b'); c.fillStyle = '#ff9ab4'; c.fillRect(h.x - 2.5 * k, y - 2 * k, k, k); c.fillStyle = '#ffffff'; c.fillRect(h.x - 1.5 * k, y - 2 * k, k, k); c.fillRect(h.x - 2.5 * k, y - k, k, k); c.restore();
}
function campPost(c, x, y, top) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, top); c.strokeStyle = INK; c.lineWidth = 9; c.stroke(); c.strokeStyle = '#8a6242'; c.lineWidth = 4.4; c.stroke(); }
export function drawCamp(c, C, V) {
  const { t, face } = V, y = C.y; c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  CAMP.hearts.forEach((dx, i) => { const x = C.c + dx; c.fillStyle = 'rgba(10, 14, 34, 0.3)'; c.beginPath(); c.ellipse(x, y + 1, 17, 4, 0, 0, 7); c.fill(); if (!C.hearts[i].on) { c.setLineDash([3, 6]); c.strokeStyle = 'rgba(255, 179, 198, 0.5)'; c.lineWidth = 2; c.beginPath(); c.arc(x, C.hearts[i].y, 15, 0, 7); c.stroke(); c.setLineDash([]); } });
  if (!V.deep) {   // without the 3D clearing: a fire and a gate of lines
    const f = C.c - 6, k = n => 26 + 9 * Math.sin(t * 0.21 + n * 2) + 5 * Math.sin(t * 0.37 + n); for (const [n, col, w] of [[0, '#ff6a1f', 21], [1, '#ffb03a', 13], [2, '#fff0b0', 7]]) { c.beginPath(); c.moveTo(f - w, y); c.quadraticCurveTo(f - w * 0.9, y - k(n) * 0.8, f + Math.sin(t * 0.17 + n) * 5, y - k(n) * (2 - n * 0.4)); c.quadraticCurveTo(f + w * 0.9, y - k(n) * 0.8, f + w, y); c.closePath(); c.fillStyle = col; c.fill(); } campPost(c, C.c + CAMP.gate - 44, y, y - 190); campPost(c, C.c + CAMP.gate + 58, y, y - 190); c.beginPath(); c.moveTo(C.c + CAMP.gate - 64, y - 182); c.lineTo(C.c + CAMP.gate + 78, y - 186); c.strokeStyle = INK; c.lineWidth = 12; c.stroke(); c.strokeStyle = '#8a6242'; c.lineWidth = 7; c.stroke();
  }
  C.hearts.forEach((h, i) => campHeart(c, h, t, i));
  {   // the board: which round it is, and an arrow
    const x = C.c + CAMP.gate - 74, top = y - 104, w = 104, sway = Math.sin(t * 0.03) * 0.012; campPost(c, x, y, top - 4); c.translate(x, top); c.rotate(-0.045 + sway); c.beginPath(); c.moveTo(-w / 2, -20); c.lineTo(w / 2 - 6, -20); c.lineTo(w / 2 + 16, 0); c.lineTo(w / 2 - 6, 20); c.lineTo(-w / 2, 20); c.closePath(); c.strokeStyle = INK; c.lineWidth = 7; c.stroke(); c.fillStyle = '#c08a58'; c.fill(); c.fillStyle = '#d8a878'; c.fillRect(-w / 2 + 3, -17, w - 12, 5);
    c.font = '800 22px ' + face; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = INK; c.fillText(C.word, 0, 2, w - 6);
  }
  c.restore();
}
// Those who are next, on the dark side of the gate: outlines with a rim of firelight, breathing.
let crowd = { key: '', dolls: [], t: 0 };
export function drawWaiting(c, C, t) {
  const key = C.next.join(); if (crowd.key !== key) crowd = { key, t: -1, dolls: C.next.map((f, i) => { const d = Object.assign(JSON.parse(PLAYER_INIT[1 + i % 3]), { x: 0, y: 0, facing: -1, onGround: true, wasGround: true, trail: [], alt: 0 }); setFighter(d, f); d.animT = i * 37; for (let k = 0; k < 40; k++) { updateArms(d); updateLegs(d); } return d; }) };
  if (crowd.t !== t) { crowd.t = t; crowd.dolls.forEach(d => { d.animT++; updateArms(d); updateLegs(d); }); }
  const n = crowd.dolls.length; pictureTo(true); crowd.dolls.forEach((d, i) => { d.x = C.c + CAMP.gate + 106 + (i - (n - 1) / 2) * 56 + (n > 1 ? 22 : 0); d.y = C.y - 40 - (i % 2) * 5; c.save(); silhouetteTo('#ff9a4a'); c.translate(-1.9, -0.6); drawStick(d); c.translate(1.9, 0.6); silhouetteTo('#0b1330'); drawStick(d); c.restore(); }); silhouetteTo(null); pictureTo(false);
}
