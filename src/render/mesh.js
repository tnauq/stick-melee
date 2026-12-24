// 3D scenery, part 1: a small mesh builder and the 4x4 matrices the backdrop needs. No library, no DOM, no game state.
// Scene space: x right (0 = centre of the main stage), y up (0 = the main stage's top surface), z towards the viewer; the fighters
// live on the plane z = 0 and 1 unit = 1 game unit. A mesh is a flat list of triangles, 12 floats per vertex:
// position 3, normal 3, linear colour 3, then emissive, animation kind and animation amount (backdrop.js's vertex shader reads them).
export const MESH_STRIDE = 12;
export const ANIM = { none: 0, sway: 1, crowd: 2, water: 3, clouds: 4, flicker: 5, screen: 6, metal: 7, lamp: 8, drift: 9 };   // metal = mirrors the lamps, lamp = one of the boss's own lights, drift = wanders through the poster's colours (Secret Forest), its amount = where it begins

export function linColor(c) {   // '#rrggbb' or [r, g, b] (already linear) -> linear rgb
  if (Array.isArray(c)) return c;
  const n = parseInt(c.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => Math.pow(v / 255, 2.2));
}
export function mixColor(a, b, f) { const p = linColor(a), q = linColor(b); return p.map((v, i) => v + (q[i] - v) * f); }

// Matrices are column-major arrays of 16, as WebGL wants them.
export function matIdentity() { return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; }
export function matMul(a, b) {
  const o = new Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  return o;
}
// Translate, then rotate about y, x and z (radians), then scale (a number or [x, y, z]).
export function matPlace(x, y, z, o = {}) {
  const s = Array.isArray(o.s) ? o.s : [o.s || 1, o.s || 1, o.s || 1];
  const cy = Math.cos(o.ry || 0), sy = Math.sin(o.ry || 0), cx = Math.cos(o.rx || 0), sx = Math.sin(o.rx || 0), cz = Math.cos(o.rz || 0), sz = Math.sin(o.rz || 0);
  const r = [cy * cz + sy * sx * sz, cx * sz, -sy * cz + cy * sx * sz, -cy * sz + sy * sx * cz, cx * cz, sy * sz + cy * sx * cz, sy * cx, -sx, cy * cx];
  return [r[0] * s[0], r[1] * s[0], r[2] * s[0], 0, r[3] * s[1], r[4] * s[1], r[5] * s[1], 0, r[6] * s[2], r[7] * s[2], r[8] * s[2], 0, x, y, z, 1];
}
export function matPerspective(fovY, aspect, near, far) {
  const f = 1 / Math.tan(fovY / 2), n = 1 / (near - far);
  return [f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * n, -1, 0, 0, 2 * far * near * n, 0];
}
export function matOrtho(l, r, b, t, n, f) {
  return [2 / (r - l), 0, 0, 0, 0, 2 / (t - b), 0, 0, 0, 0, -2 / (f - n), 0, -(r + l) / (r - l), -(t + b) / (t - b), -(f + n) / (f - n), 1];
}
export function matLookAt(eye, at, up) {
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const nrm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const z = nrm(sub(eye, at)), x = nrm(cross(up, z)), y = cross(z, x);
  return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1];
}

// Options every shape takes: e = emissive strength, k = ANIM kind, a = animation amount or phase (or a function of the corner), rx / ry / rz = rotation about its own origin.
export function meshBuilder(seed = 1) {
  const data = []; let M = matIdentity(), rs = seed >>> 0;
  const rnd = () => { rs = (rs + 0x6D2B79F5) >>> 0; let t = rs; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const put = p => [M[0] * p[0] + M[4] * p[1] + M[8] * p[2] + M[12], M[1] * p[0] + M[5] * p[1] + M[9] * p[2] + M[13], M[2] * p[0] + M[6] * p[1] + M[10] * p[2] + M[14]];
  const B = {
    data, rnd, range: (a, b) => a + rnd() * (b - a), pick: l => l[Math.floor(rnd() * l.length)],
    // One flat-shaded triangle. `out` = a point the normal must face away from (the inside of a convex shape), or 'up'.
    tri(a, b, c, col, o = {}, out) {
      const A = put(a), P = put(b), C = put(c);
      let n = [(P[1] - A[1]) * (C[2] - A[2]) - (P[2] - A[2]) * (C[1] - A[1]), (P[2] - A[2]) * (C[0] - A[0]) - (P[0] - A[0]) * (C[2] - A[2]), (P[0] - A[0]) * (C[1] - A[1]) - (P[1] - A[1]) * (C[0] - A[0])];
      const l = Math.hypot(n[0], n[1], n[2]); if (l < 1e-9) return B;
      n = n.map(v => v / l);
      if (out === 'up' ? n[1] < 0 : out && (() => { const O = put(out); return n[0] * (A[0] - O[0]) + n[1] * (A[1] - O[1]) + n[2] * (A[2] - O[2]) < 0; })()) n = n.map(v => -v);
      const K = linColor(col), e = o.e || 0, k = o.k || 0;
      [[A, a], [P, b], [C, c]].forEach(([p, q]) => data.push(p[0], p[1], p[2], n[0], n[1], n[2], K[0], K[1], K[2], e, k, typeof o.a === 'function' ? o.a(q) : o.a || 0));
      return B;
    },
    quad(a, b, c, d, col, o, out) { B.tri(a, b, c, col, o, out); return B.tri(a, c, d, col, o, out); },
    at(x, y, z, o, fn) { const keep = M; M = matMul(M, matPlace(x, y, z, o)); fn(B); M = keep; return B; },
    // A box standing on (x, y, z): centred in x and z, y = its bottom. o.taper = size of the top relative to the bottom, o.top = top colour.
    box(x, y, z, w, h, d, col, o = {}) {
      const keep = M; if (o.rx || o.ry || o.rz) { M = matMul(M, matPlace(x, y, z, o)); x = y = z = 0; }
      const t = o.taper === undefined ? 1 : o.taper, a = w / 2, b = d / 2, c = [x, y + h / 2, z];
      const L = [[x - a, y, z - b], [x + a, y, z - b], [x + a, y, z + b], [x - a, y, z + b]], U = [[x - a * t, y + h, z - b * t], [x + a * t, y + h, z - b * t], [x + a * t, y + h, z + b * t], [x - a * t, y + h, z + b * t]];
      B.quad(U[0], U[1], U[2], U[3], o.top || col, o, c); B.quad(L[0], L[1], L[2], L[3], col, o, c);
      for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; B.quad(L[i], L[j], U[j], U[i], col, o, c); }
      M = keep; return B;
    },
    // A frustum on (x, y, z): radius r0 at the bottom, r1 at the top (0 = a cone), n sides.
    cyl(x, y, z, r0, r1, h, n, col, o = {}) {
      const keep = M; if (o.rx || o.ry || o.rz) { M = matMul(M, matPlace(x, y, z, o)); x = y = z = 0; }
      const c = [x, y + h / 2, z], p = (r, i, yy) => { const a = (i + 0.5) / n * Math.PI * 2; return [x + Math.cos(a) * r, yy, z + Math.sin(a) * r]; };
      for (let i = 0; i < n; i++) {
        const a = p(r0, i, y), b = p(r0, i + 1, y), u = p(r1, i, y + h), v = p(r1, i + 1, y + h);
        if (r1 > 0) { B.quad(a, b, v, u, col, o, c); B.tri(u, v, [x, y + h, z], o.top || col, o, c); } else B.tri(a, b, [x, y + h, z], col, o, c);
        if (!o.open) B.tri(a, b, [x, y, z], col, o, c);
      }
      M = keep; return B;
    },
    // A low-poly ball; o.jit = how lumpy (0..1), o.sy = vertical squash, o.shade = colour of its underside.
    ball(x, y, z, r, col, o = {}) {
      const n = o.n || 8, m = o.m || Math.max(3, Math.round(n * 0.6)), j = o.jit || 0, sy = o.sy || 1, P = [], c = [x, y, z];
      for (let v = 0; v <= m; v++) { const row = [], ph = v / m * Math.PI; for (let i = 0; i < n; i++) { const th = (i + (v % 2) * 0.5) / n * Math.PI * 2, q = r * (1 + (v === 0 || v === m ? 0 : (rnd() - 0.5) * j)); row.push([x + Math.sin(ph) * Math.cos(th) * q, y + Math.cos(ph) * q * sy, z + Math.sin(ph) * Math.sin(th) * q]); } P.push(row); }
      for (let v = 0; v < m; v++) for (let i = 0; i < n; i++) {
        const k = (i + 1) % n, C = o.shade ? mixColor(col, o.shade, Math.min(1, v / (m - 1))) : col;
        B.tri(P[v][i], P[v][k], P[v + 1][i], C, o, c); B.tri(P[v][k], P[v + 1][k], P[v + 1][i], C, o, c);
      }
      return B;
    },
    // A ring in the x-y plane around (x, y, z): centre radius R, square section w (radial) x d (deep); o.from / o.to = arc in radians.
    ring(x, y, z, R, w, d, n, col, o = {}) {
      const f = o.from || 0, t = o.to === undefined ? Math.PI * 2 : o.to, p = (a, r, zz) => [x + Math.cos(a) * r, y + Math.sin(a) * r, zz];
      for (let i = 0; i < n; i++) {
        const a = f + (t - f) * i / n, b = f + (t - f) * (i + 1) / n, m = (a + b) / 2, c = [x + Math.cos(m) * R, y + Math.sin(m) * R, z];
        const I = R - w / 2, O = R + w / 2, F = z + d / 2, K = z - d / 2;
        B.quad(p(a, I, F), p(b, I, F), p(b, O, F), p(a, O, F), col, o, c); B.quad(p(a, I, K), p(b, I, K), p(b, O, K), p(a, O, K), col, o, c);
        B.quad(p(a, O, F), p(b, O, F), p(b, O, K), p(a, O, K), col, o, c); B.quad(p(a, I, F), p(b, I, F), p(b, I, K), p(a, I, K), o.inner || col, o, c);
        if (t - f < 6.28) { if (i === 0) B.quad(p(a, I, F), p(a, O, F), p(a, O, K), p(a, I, K), col, o, c); if (i === n - 1) B.quad(p(b, I, F), p(b, O, F), p(b, O, K), p(b, I, K), col, o, c); }
      }
      return B;
    },
    // A square bar from point a to point b, t thick (cables, lattices, railings).
    bar(a, b, t, col, o = {}) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 1, u = Math.abs(d[1]) / l > 0.9 ? [1, 0, 0] : [0, 1, 0];
      const s = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]], sl = Math.hypot(s[0], s[1], s[2]); for (let i = 0; i < 3; i++) s[i] *= t / 2 / sl;
      const v = [s[1] * d[2] - s[2] * d[1], s[2] * d[0] - s[0] * d[2], s[0] * d[1] - s[1] * d[0]].map(q => q / l), c = [0, 1, 2].map(i => (a[i] + b[i]) / 2);
      const q = (p, i) => { const f = i === 0 || i === 3 ? -1 : 1, g = i < 2 ? -1 : 1; return [p[0] + s[0] * f + v[0] * g, p[1] + s[1] * f + v[1] * g, p[2] + s[2] * f + v[2] * g]; };
      for (let i = 0; i < 4; i++) B.quad(q(a, i), q(a, (i + 1) % 4), q(b, (i + 1) % 4), q(b, i), col, o, c);
      B.quad(q(a, 0), q(a, 1), q(a, 2), q(a, 3), col, o, c); return B.quad(q(b, 0), q(b, 1), q(b, 2), q(b, 3), col, o, c);
    },
    // A convex outline [[x, y], ...] pushed back from z0 to z1.
    slab(pts, z0, z1, col, o = {}) {
      const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length, cy = pts.reduce((s, p) => s + p[1], 0) / pts.length, c = [cx, cy, (z0 + z1) / 2];
      pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length];
        B.tri([cx, cy, z0], [p[0], p[1], z0], [q[0], q[1], z0], col, o, c); B.tri([cx, cy, z1], [p[0], p[1], z1], [q[0], q[1], z1], col, o, c);
        B.quad([p[0], p[1], z0], [q[0], q[1], z0], [q[0], q[1], z1], [p[0], p[1], z1], o.side || col, o, c); });
      return B;
    },
    // A height field: fy(x, z) and fc(x, z, y) over nx by nz cells.
    field(x0, x1, z0, z1, nx, nz, fy, fc, o = {}) {
      const P = (i, k) => { const x = x0 + (x1 - x0) * i / nx, z = z0 + (z1 - z0) * k / nz; return [x, fy(x, z), z]; };
      for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) {
        const a = P(i, k), b = P(i + 1, k), c = P(i + 1, k + 1), d = P(i, k + 1);
        B.tri(a, b, c, fc((a[0] + b[0] + c[0]) / 3, (a[2] + b[2] + c[2]) / 3, (a[1] + b[1] + c[1]) / 3), o, 'up'); B.tri(a, c, d, fc((a[0] + c[0] + d[0]) / 3, (a[2] + c[2] + d[2]) / 3, (a[1] + c[1] + d[1]) / 3), o, 'up');
      }
      return B;
    },
  };
  return B;
}
