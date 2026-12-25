// A GIF, written by hand (ROADMAP M5-SOC-01). Pure: pictures in, bytes out; nothing here knows the page.
//   gifColors() -> { see(rgba) (a picture that shows which colours there are), palette(n) }; gifIndex(palette, w) -> f(rgba, out): the nearest colour of every dot; gifMaker(w, h, palette) -> { add(dots, hundredths), end() }
const GIF_CLEAR = 255, GIF_GRID = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];   // 255 = "as before"; the grid breaks up the steps in a smooth sky, always the same way at the same place, so that what stands still stays still
export function gifColors() {   // counts colours in steps of 8, then cuts the cloud of them into n boxes, each time the one with the most in it and the longest side, where half of it lies on either side
  const N = new Float64Array(32768); return {
    see(P) { for (let i = 0; i < P.length; i += 16) N[P[i] >> 3 << 10 | P[i + 1] >> 3 << 5 | P[i + 2] >> 3]++; },
    palette(n = 255) {
      const all = []; for (let k = 0; k < 32768; k++) if (N[k]) all.push([k >> 10, k >> 5 & 31, k & 31, Math.sqrt(N[k])]); if (!all.length) return [[0, 0, 0]];   // the root: a small bright thing counts for something beside a big sky
      const box = L => { let sum = 0, best = 0, axis = 0; for (const q of L) sum += q[3]; for (let a = 0; a < 3; a++) { let lo = 99, hi = -1; for (const q of L) { if (q[a] < lo) lo = q[a]; if (q[a] > hi) hi = q[a]; } const s = (hi - lo) * [1, 1.25, 0.7][a]; if (s > best) { best = s; axis = a; } } return { L, axis, worth: best * best * sum }; };
      const B = [box(all)]; while (B.length < n) { let k = 0; for (let i = 1; i < B.length; i++) if (B[i].worth > B[k].worth) k = i; if (!(B[k].worth > 0)) break; const { L, axis } = B[k]; L.sort((p, q) => p[axis] - q[axis]); let half = 0; for (const q of L) half += q[3] / 2; let i = 0, s = 0; while (i < L.length - 1 && s + L[i][3] <= half) s += L[i++][3]; const v = L[i][axis]; let c = L.findIndex(q => q[axis] === v); if (c === 0) c = L.findIndex(q => q[axis] > v); B.splice(k, 1, box(L.slice(0, c)), box(L.slice(c))); }
      return B.map(({ L }) => { const m = [0, 0, 0]; let s = 0; for (const q of L) { s += q[3]; for (let a = 0; a < 3; a++) m[a] += q[a] * q[3]; } return m.map(v => Math.min(255, Math.round(v / s * 8.226))); });
    } };
}
export function gifIndex(pal, w, rough = 2.5) {
  const near = new Int16Array(32768).fill(-1), find = k => { const r = (k >> 10) * 8.226, g = (k >> 5 & 31) * 8.226, b = (k & 31) * 8.226; let at = 0, best = 1e9; for (let i = 0; i < pal.length; i++) { const x = pal[i][0] - r, y = pal[i][1] - g, z = pal[i][2] - b, d = x * x * 1.1 + y * y * 1.6 + z * z * 0.7; if (d < best) { best = d; at = i; } } return (near[k] = at); }, G = GIF_GRID.map(v => (v - 7.5) / 7.5 * rough + 4), c = v => (v < 0 ? 0 : v > 255 ? 31 : v >> 3);
  return (P, out) => { for (let i = 0, j = 0; j < out.length; i += 4, j++) { const d = G[(Math.floor(j / w) & 3) << 2 | (j % w & 3)], k = c(P[i] + d) << 10 | c(P[i + 1] + d) << 5 | c(P[i + 2] + d), n = near[k]; out[j] = n < 0 ? find(k) : n; } return out; };
}
export function gifMaker(w, h, pal, loops = 0) {
  let B = new Uint8Array(1 << 20), n = 0, was = null, mark = 0, frames = 0; const room = k => { if (n + k > B.length) { const C = new Uint8Array(Math.max(B.length * 2, n + k)); C.set(B); B = C; } }, put = (...L) => { room(L.length); for (const v of L) B[n++] = v; }, two = v => put(v & 255, v >> 8 & 255), seen = new Int32Array(4096 * 256);   // what has been put into words so far; each entry carries the number of its clearing, so nothing has to be wiped
  put(...[...'GIF89a'].map(q => q.charCodeAt(0))); two(w); two(h); put(0xF7, 0, 0); for (let i = 0; i < 256; i++) put(...(pal[i] || [0, 0, 0])); put(0x21, 0xFF, 11, ...[...'NETSCAPE2.0'].map(q => q.charCodeAt(0)), 3, 1); two(loops); put(0);
  function pack(D, x0, y0, bw, bh) {   // LZW: every known sequence becomes one number; the numbers get longer as there are more of them, and at 4096 everything is forgotten
    room(bw * bh * 2 + 1024); B[n++] = 8; let size = 9, next = 258, bits = 0, held = 0, block = n++, len = 0; const byte = v => { if (len === 255) { B[block] = 255; block = n++; len = 0; room(300); } B[n++] = v; len++; }, code = c => { bits |= c << held; held += size; while (held >= 8) { byte(bits & 255); bits >>>= 8; held -= 8; } }, clear = () => { code(256); size = 9; next = 258; mark++; };
    clear(); let word = D[y0 * w + x0]; for (let y = y0; y < y0 + bh; y++) for (let x = x0 + (y === y0 ? 1 : 0), i = y * w + x; x < x0 + bw; x++, i++) { const v = D[i], k = word << 8 | v, e = seen[k]; if (e >>> 12 === mark) { word = e & 4095; continue; } code(word); if (next < 4096) { seen[k] = mark << 12 | next; if (next === 1 << size && size < 12) size++; next++; } else clear(); word = v; }
    code(word); code(257); if (held > 0) byte(bits & 255); B[block] = len; if (len) put(0);
  }
  return {
    get frames() { return frames; }, get bytes() { return n; },
    add(dots, cs) {   // dots = one colour number per dot; cs = how long it stays, in hundredths of a second. Only the part that has changed is written
      let x0 = 0, y0 = 0, x1 = w - 1, y1 = h - 1, D = dots; if (was) { x0 = w; y0 = h; x1 = y1 = -1; D = new Uint8Array(w * h); for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { if (dots[i] === was[i]) { D[i] = GIF_CLEAR; continue; } D[i] = dots[i]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } if (x1 < 0) { x0 = y0 = x1 = y1 = 0; D[0] = GIF_CLEAR; } }
      put(0x21, 0xF9, 4, was ? 5 : 4); two(cs); put(GIF_CLEAR, 0, 0x2C); two(x0); two(y0); two(x1 - x0 + 1); two(y1 - y0 + 1); put(0); pack(D, x0, y0, x1 - x0 + 1, y1 - y0 + 1); was = dots.slice(); frames++;
    },
    end() { put(0x3B); return B.slice(0, n); },
  };
}
