// A QR code for the link of a private game (ROADMAP M4-NET-10): a friend in the same room points his camera at it. Versions 1 to 5 at error level L, one block each: up to 106 bytes.
// qrCode(text) -> rows of true (dark) and false, without the quiet border, or null when the text is too long. Pure.
const QR_DATA = [19, 34, 55, 80, 108], QR_FIX = [7, 10, 15, 20, 26];   // per version: codewords with data, codewords that mend
const qrExp = [], qrLog = []; for (let i = 0, x = 1; i < 255; i++) { qrExp[i] = x; qrLog[x] = i; x <<= 1; if (x > 255) x ^= 0x11d; }
const qrMul = (a, b) => (a && b ? qrExp[(qrLog[a] + qrLog[b]) % 255] : 0);
function qrMend(data, n) {   // Reed-Solomon: what is left when the data are divided by (x - 1)(x - 2)(x - 4) ...
  let g = [1]; for (let i = 0; i < n; i++) { const h = Array(g.length + 1).fill(0); g.forEach((c, k) => { h[k] ^= c; h[k + 1] ^= qrMul(c, qrExp[i]); }); g = h; }
  const r = data.concat(Array(n).fill(0)); for (let i = 0; i < data.length; i++) { const f = r[i]; if (f) g.forEach((c, k) => { r[i + k] ^= qrMul(c, f); }); } return r.slice(data.length);
}
const QR_MASKS = [(r, c) => (r + c) % 2 === 0, r => r % 2 === 0, (r, c) => c % 3 === 0, (r, c) => (r + c) % 3 === 0, (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0, (r, c) => (r * c) % 2 + (r * c) % 3 === 0, (r, c) => ((r * c) % 2 + (r * c) % 3) % 2 === 0, (r, c) => ((r + c) % 2 + (r * c) % 3) % 2 === 0];
function qrPrice(M) {   // how hard it is to read, by the four rules of the standard: long runs, blocks, patterns that look like a corner, too dark or too light
  const n = M.length; let p = 0, dark = 0; const lines = [...M, ...M.map((_, c) => M.map(R => R[c]))];
  for (const L of lines) { let run = 1; for (let i = 1; i <= n; i++) { if (i < n && L[i] === L[i - 1]) run++; else { if (run >= 5) p += run - 2; run = 1; } } const s = L.map(Number).join(''); for (let i = 0; i + 11 <= n; i++) { const w = s.slice(i, i + 11); if (w === '10111010000' || w === '00001011101') p += 40; } }
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { if (M[r][c]) dark++; if (r && c && M[r][c] === M[r - 1][c] && M[r][c] === M[r][c - 1] && M[r][c] === M[r - 1][c - 1]) p += 3; } return p + 10 * Math.floor(Math.abs(dark * 20 / (n * n) - 10));
}
export function qrCode(text) {
  const B = [...new TextEncoder().encode(text)], v = QR_DATA.findIndex(d => B.length + 2 <= d); if (v < 0) return null;
  const bits = [], put = (x, n) => { for (let i = n - 1; i >= 0; i--) bits.push(x >> i & 1); }, size = QR_DATA[v] * 8; put(4, 4); put(B.length, 8); B.forEach(b => put(b, 8)); for (let i = 0; i < 4 && bits.length < size; i++) bits.push(0); while (bits.length % 8) bits.push(0);
  const data = []; for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(''), 2)); for (let i = 0; data.length < QR_DATA[v]; i++) data.push(i % 2 ? 0x11 : 0xec); const all = data.concat(qrMend(data, QR_FIX[v]));
  const n = 21 + 4 * v, T = Array.from({ length: n }, () => Array(n).fill(null)), box = (r0, c0) => { for (let r = -1; r < 8; r++) for (let c = -1; c < 8; c++) { const y = r0 + r, x = c0 + c; if (y < 0 || x < 0 || y >= n || x >= n) continue; const d = Math.max(Math.abs(r - 3), Math.abs(c - 3)); T[y][x] = d === 3 || d < 2; } };
  box(0, 0); box(0, n - 7); box(n - 7, 0); if (v) for (let r = -2; r < 3; r++) for (let c = -2; c < 3; c++) T[n - 7 + r][n - 7 + c] = Math.max(Math.abs(r), Math.abs(c)) !== 1; for (let i = 8; i < n - 8; i++) T[6][i] = T[i][6] = i % 2 === 0; T[n - 8][8] = true;
  for (let i = 0; i < 9; i++) { if (T[8][i] === null) T[8][i] = false; if (T[i][8] === null) T[i][8] = false; } for (let i = 0; i < 8; i++) { if (T[8][n - 1 - i] === null) T[8][n - 1 - i] = false; if (T[n - 1 - i][8] === null) T[n - 1 - i][8] = false; }   // kept free for the note about the mask
  const free = T.map(R => R.map(q => q === null)), stream = all.flatMap(b => [7, 6, 5, 4, 3, 2, 1, 0].map(i => b >> i & 1)); let k = 0, up = true;
  for (let c = n - 1; c > 0; c -= 2) { if (c === 6) c--; for (let i = 0; i < n; i++) { const r = up ? n - 1 - i : i; for (const x of [c, c - 1]) if (free[r][x]) T[r][x] = !!(stream[k++] || 0); } up = !up; }
  let best = null, price = Infinity; QR_MASKS.forEach((mask, m) => {
    const M = T.map((R, r) => R.map((q, c) => (free[r][c] && mask(r, c) ? !q : q))); let f = (1 << 3 | m) << 10; for (let i = 14; i >= 10; i--) if (f >> i & 1) f ^= 0x537 << (i - 10); f = ((1 << 3 | m) << 10 | f) ^ 0x5412; const bit = i => !!(f >> i & 1);
    for (let i = 0; i < 6; i++) { M[i][8] = bit(i); M[8][n - 1 - i] = bit(i); } M[7][8] = bit(6); M[8][n - 7] = bit(6); M[8][8] = bit(7); M[8][n - 8] = bit(7); M[8][7] = bit(8); M[n - 7][8] = bit(8); for (let i = 9; i < 15; i++) { M[8][14 - i] = bit(i); M[n - 15 + i][8] = bit(i); }
    const p = qrPrice(M); if (p < price) { price = p; best = M; }
  }); return best;
}
