// The same numbers in every browser (M4-DET-04). Plus, minus, times, divided by and Math.sqrt are exact by the standard; Math.sin, cos, atan2, acos, hypot, pow, exp and log are not: Chrome, Safari and Firefox may differ in the last
// digit, and a replay (or an online match) would slowly drift apart. This `Math` takes the place of the built-in one in index.html and in every module of the simulation: those functions are computed here from exact steps only
// (the classic fdlibm formulas, error below one unit in the last place), everything else is the built-in function. asin, sinh, log2, cbrt and their like and ** are not covered: the simulation must not use them.
export const Math = (() => {
  const M = globalThis.Math, sqrt = M.sqrt, HALF = 1.57079632679489655800, REST = 1.2246467991473531772e-16;
  const kSin = (x, y) => { const z = x * x, v = z * x, r = 8.33333333332248946124e-03 + z * (-1.98412698298579493134e-04 + z * (2.75573137070700676789e-06 + z * (-2.50507602534068634195e-08 + z * 1.58969099521155010221e-10))); return x - ((z * (0.5 * y - v * r) - y) - v * -1.66666666666666324348e-01); };
  const kCos = (x, y) => { const z = x * x, r = z * (4.16666666666666019037e-02 + z * (-1.38888888888741095749e-03 + z * (2.48015872894767294178e-05 + z * (-2.75573143513906633035e-07 + z * (2.08757232129817482790e-09 + z * -1.13596475577881948265e-11))))), h = 0.5 * z, w = 1 - h; return w + (((1 - w) - h) + (z * r - x * y)); };
  let y0 = 0, y1 = 0; const turn = x => {   // x = n quarter turns + y0 + y1 -> n modulo 4 (pi / 2 in three pieces, so that nothing is lost)
    if (x > 8e5 || x < -8e5) x %= 6.283185307179586; if (x <= 0.7853981633974483 && x >= -0.7853981633974483) { y0 = x; y1 = 0; return 0; }
    const n = M.round(x * 6.36619772367581382433e-01), t = x - n * 1.57079632673412561417e+00, a = n * 6.07710050630396597660e-11, r = t - a, w = n * 2.02226624879595063154e-21 - ((t - r) - a); y0 = r - w; y1 = (r - y0) - w; return n & 3;
  };
  const sin = x => { x = +x; const n = turn(x); return n === 0 ? kSin(y0, y1) : n === 1 ? kCos(y0, y1) : n === 2 ? -kSin(y0, y1) : -kCos(y0, y1); }, cos = x => { x = +x; const n = turn(x); return n === 0 ? kCos(y0, y1) : n === 1 ? -kSin(y0, y1) : n === 2 ? -kCos(y0, y1) : kSin(y0, y1); };
  const HI = [4.63647609000806093515e-01, 7.85398163397448278999e-01, 9.82793723247329054082e-01, HALF], LO = [2.26987774529616870924e-17, 3.06161699786838301793e-17, 1.39033110312309984516e-17, 6.12323399573676603587e-17];
  const atan = v => {
    v = +v; let x = v < 0 ? -v : v, id = -1; if (!(x >= 0.4375)) { if (x !== x || x < 1e-9) return v; } else if (x < 1.1875) { if (x < 0.6875) { id = 0; x = (2 * x - 1) / (2 + x); } else { id = 1; x = (x - 1) / (x + 1); } } else if (x < 2.4375) { id = 2; x = (x - 1.5) / (1 + 1.5 * x); } else { id = 3; x = -1 / x; }
    const z = x * x, w = z * z, s = z * (3.33333333333329318027e-01 + w * (1.42857142725034663711e-01 + w * (9.09088713343650656196e-02 + w * (6.66107313738753120669e-02 + w * (4.97687799461593236017e-02 + w * 1.62858201153657823623e-02))))) + w * (-1.99999999998764832476e-01 + w * (-1.11111104054623557880e-01 + w * (-7.69187620504482999495e-02 + w * (-5.83357013379057348645e-02 + w * -3.65315727442169155270e-02))));
    const r = id < 0 ? x - x * s : HI[id] - ((x * s - LO[id]) - x); return v < 0 ? -r : r;
  };
  const minus = v => v < 0 || (v === 0 && 1 / v < 0), atan2 = (y, x) => {
    y = +y; x = +x; if (x !== x || y !== y) return NaN; const back = minus(x), down = minus(y); if (y === 0) return back ? (down ? -M.PI : M.PI) : y; if (x === 0) return down ? -HALF : HALF;
    const ay = down ? -y : y, ax = back ? -x : x, z = ax === Infinity ? (ay === Infinity ? 0.7853981633974483 : 0) : atan(ay / ax); return back ? (down ? (z - REST) - M.PI : M.PI - (z - REST)) : down ? -z : z;
  };
  const F = new Float64Array(1), U = new Uint32Array(F.buffer), ratio = z => z * (1.66666666666666657415e-01 + z * (-3.25565818622400915405e-01 + z * (2.01212532134862925881e-01 + z * (-4.00555345006794114027e-02 + z * (7.91534994289814532176e-04 + z * 3.47933107596021167570e-05))))) / (1 + z * (-2.40339491173441421878 + z * (2.02094576023350569471 + z * (-6.88283971605453293030e-01 + z * 7.70381505559019352791e-02))));
  const acos = x => {
    x = +x; if (!(x > -1 && x < 1)) return x === 1 ? 0 : x === -1 ? M.PI : NaN; if (x > -0.5 && x < 0.5) return HALF - (x - (6.12323399573676603587e-17 - x * ratio(x * x))); if (x < 0) { const z = (1 + x) * 0.5, s = sqrt(z); return M.PI - 2 * (s + (ratio(z) * s - 6.12323399573676603587e-17)); }
    const z = (1 - x) * 0.5, s = sqrt(z); F[0] = s; U[0] = 0; const d = F[0], c = (z - d * d) / (s + d); return 2 * (d + (ratio(z) * s + c));
  };
  const hypot = (...L) => {   // V8's own way: scaled by the largest, the rounding errors added up
    let most = 0, odd = false; for (let i = 0; i < L.length; i++) { const v = L[i] = M.abs(+L[i]); if (v === Infinity) return v; if (v !== v) odd = true; else if (v > most) most = v; } if (odd) return NaN; if (most === 0) return 0;
    let sum = 0, off = 0; for (let i = 0; i < L.length; i++) { const n = L[i] / most, add = n * n - off, next = sum + add; off = (next - sum) - add; sum = next; } return sqrt(sum) * most;
  };
  const two = k => { let r = 1; for (; k > 0; k--) r *= 2; for (; k < 0; k++) r /= 2; return r; };
  const exp = x => {
    x = +x; if (x !== x) return x; if (x > 709.782712893384) return Infinity; if (x < -745.1332191019411) return 0; const k = M.round(1.44269504088896338700 * x), hi = x - k * 6.93147180369123816490e-01, lo = k * 1.90821492927058770002e-10, r = hi - lo, t = r * r;
    const c = r - t * (1.66666666666666019037e-01 + t * (-2.77777777770155933842e-03 + t * (6.61375632143793436117e-05 + t * (-1.65339022054652515390e-06 + t * 4.13813679705723846039e-08)))); return (1 - ((lo - (r * c) / (2 - c)) - hi)) * two(k);
  };
  const log = x => {
    x = +x; if (!(x > 0)) return x === 0 ? -Infinity : NaN; if (x === Infinity) return x; let k = 0; while (x > 1.4142135623730951) { x /= 2; k++; } while (x < 0.7071067811865476) { x *= 2; k--; }
    const f = x - 1, s = f / (2 + f), z = s * s, w = z * z, R = z * (6.666666666666735130e-01 + w * (2.857142874366239149e-01 + w * (1.818357216161805012e-01 + w * 1.479819860510258591e-01))) + w * (3.999999999940941908e-01 + w * (2.222219843214978396e-01 + w * 1.531383769920937332e-01)), h = 0.5 * f * f; return k * 6.93147180369123816490e-01 - ((h - (s * (h + R) + k * 1.90821492927058770002e-10)) - f);
  };
  const pow = (x, y) => {
    x = +x; y = +y; if (y === 0) return 1; if (x !== x || y !== y) return NaN; if (M.floor(y) === y && y >= -1024 && y <= 1024) { let r = 1, b = x; for (let n = M.abs(y); n > 0; n = M.floor(n / 2)) { if (n % 2) r *= b; b *= b; } return y < 0 ? 1 / r : r; }
    if (x === 0) return y > 0 ? 0 : Infinity; return y === 0.5 ? sqrt(x) : x < 0 ? NaN : exp(y * log(x));
  };
  const out = {}; for (const k of Object.getOwnPropertyNames(M)) if (k !== 'random') out[k] = M[k]; Object.defineProperty(out, 'random', { get: () => M.random, set: f => { M.random = f; } });   // chance stays the built-in one, also when somebody replaces it later
  return Object.assign(out, { sin, cos, tan: x => sin(x) / cos(x), atan, atan2, acos, hypot, exp, log, pow });
})();
