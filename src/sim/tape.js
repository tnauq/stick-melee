// Replays (M3-REP-01): one person's controls, update by update, in very few bytes. Pure: no DOM, no game state.
// An input is what sampleP1Input makes: ten bytes = both stick axes (steps of 1/80, as in Melee), held buttons, edges, how hard the shield is pressed, the C-stick (flicked, held).
// Most updates follow from the one before (a held button stays held, an edge lasts one update), so only surprises are written:
//   00nnnnnn                 n + 1 updates as expected
//   01xxxyyy                 only the stick moved, by -4 to 3 steps each way
//   1cbaaaaa + the bytes of  a small stick step (1 byte) or a whole stick (2), held buttons (1), edges (2), C-stick flick (2), C-stick held (2), shield pressure (1)
import { Math } from './exact.js';
import { STICK } from '../data/thresholds.js';
export const tapes = (() => {
  const W = 10, NONE = 255, HELD = ['jump', 'attackHeld', 'specialHeld', 'shield', 'analog', 'instantA', 'instantB', 'kbTapJump'], EDGE = ['jumpPressed', 'attackPressed', 'specialPressed', 'shieldPressed', 'grabPressed', 'taunt', 'smashFlick', 'dropFlick'];
  const q = v => Math.round(v * 80) + 80, un = b => (b - 80) / 80, bits = (o, L) => L.reduce((a, k, i) => a | (o[k] ? 1 << i : 0), 0), pair = v => (v ? [q(v.x), q(v.y)] : [NONE, NONE]), point = (a, b) => (a === NONE ? null : { x: un(a), y: un(b) });
  const step = v => Math.round(v * 80) / 80 + 0;   // a stick axis in steps of 1/80 (never -0)
  const oct = (x, y) => (Math.hypot(x, y) > STICK.smash ? Math.round(Math.atan2(y, x) / (Math.PI / 4)) & 7 : -1), side = x => (Math.abs(x) > STICK.smash ? Math.sign(x) : 0);
  function pack(p) {
    const e = p.sdi ? (Math.round(Math.atan2(p.sdi.y, p.sdi.x) / (Math.PI / 4)) & 7) + 1 : 0;
    return [q(p.stickX), q(p.stickY), bits(p, HELD), bits(p, EDGE), (p.dash ? 1 : 0) | (p.downEdge ? 2 : 0) | (p.leave ? 3 : p.sideEdge + 1) << 2 | e << 4, q(p.shieldPress) - 80, ...pair(p.cstick), ...pair(p.cstickHeld)];
  }
  function unpack(D, i = 0) {   // the input object again, field by field in the order of sampleP1Input
    const b = k => D[i + k], x = un(b(0)), y = un(b(1)), h = k => !!(b(2) & 1 << HELD.indexOf(k)), e = k => !!(b(3) & 1 << EDGE.indexOf(k)), o = (b(4) >> 4) - 1; if ((b(4) >> 2 & 3) === 3) return Object.assign(unpack(BLANK), { leave: true });
    return { stickX: x, stickY: y, analog: h('analog'), move: Math.abs(x) > STICK.move ? x : 0, dash: !!(b(4) & 1), up: y < -STICK.tilt, down: y > STICK.tilt, dropFlick: e('dropFlick'), jump: h('jump'), jumpPressed: e('jumpPressed'), kbTapJump: h('kbTapJump'), attackHeld: h('attackHeld'), specialHeld: h('specialHeld'), instantA: h('instantA'), instantB: h('instantB'),
      attackPressed: e('attackPressed'), specialPressed: e('specialPressed'), smashFlick: e('smashFlick'), shield: h('shield'), shieldPress: b(5) / 80, grabPressed: e('grabPressed'), taunt: e('taunt'), cstick: point(b(6), b(7)), cstickHeld: point(b(8), b(9)), shieldPressed: e('shieldPressed'), sideEdge: (b(4) >> 2 & 3) - 1, downEdge: !!(b(4) & 2), sdi: o < 0 ? null : { x: Math.cos(o * Math.PI / 4), y: Math.sin(o * Math.PI / 4) } };
  }
  const BLANK = [80, 80, 0, 0, 4, 80, NONE, NONE, NONE, NONE], LEAVE = [80, 80, 0, 0, 12, 80, NONE, NONE, NONE, NONE];   // LEAVE (M5-NET-02): nobody is at these controls any more, a CPU takes them (src/sim/match.js); no hand can press it
  function edges(was, x, y, held) {   // the two bytes of edges that follow from the update before and the new sticks and buttons
    const up = held & ~was[2], vx = un(x), vy = un(y), wx = un(was[0]), wy = un(was[1]), s = side(vx), o = oct(vx, vy);
    return [(up & 1 ? 1 : 0) | (up & 2 ? 2 : 0) | (up & 4 ? 4 : 0) | (up & 8 ? 8 : 0), (held & 16 ? (Math.abs(vx) > STICK.smash ? 1 : 0) : x === was[0] ? was[4] & 1 : 0) | (vy > STICK.smash && !(wy > STICK.smash) ? 2 : 0) | ((s !== 0 && s !== side(wx) ? s : 0) + 1) << 2 | (o >= 0 && o !== oct(wx, wy) ? o + 1 : 0) << 4];
  }
  const follow = w => [w[0], w[1], w[2], ...edges(w, w[0], w[1], w[2]), w[5], NONE, NONE, w[8], w[9]];   // the update after w when nothing new is pressed
  const axis = v => Math.min(160, v), fit = (b, left) => { if (left && b[4] === LEAVE[4]) return LEAVE; const x = Array.from(b), pt = i => { if (x[i] > 160 || x[i + 1] > 160) x[i] = x[i + 1] = NONE; }; x[0] = axis(x[0]); x[1] = axis(x[1]); if ((x[4] >> 2 & 3) === 3) x[4] ^= 8; if (x[4] >> 4 > 8) x[4] &= 15; x[5] = Math.max(80, axis(x[5])); pt(6); pt(8); return x; };   // M4-NET-01: ten bytes from somewhere else, made valid; left = LEAVE may stand there (who watches is told by the host)
  return {
    step, pack, unpack, follow, fit, size: W, still: BLANK, leave: LEAVE,
    blank: () => ({ out: [], run: 0, n: 0, was: BLANK.slice() }),   // an empty tape
    add(T, input) {
      const b = pack(input), w = T.was, dx = b[0] - w[0], dy = b[1] - w[1], E = edges(w, b[0], b[1], b[2]); let m = 0; const o = []; T.n++;
      if (dx || dy) { if (dx >= -8 && dx < 8 && dy >= -8 && dy < 8) { m |= 1; o.push((dx + 8) << 4 | (dy + 8)); } else { m |= 2; o.push(b[0], b[1]); } }
      if (b[2] !== w[2]) { m |= 4; o.push(b[2]); } if (b[3] !== E[0] || b[4] !== E[1]) { m |= 8; o.push(b[3], b[4]); } if (b[6] !== NONE) { m |= 16; o.push(b[6], b[7]); } if (b[8] !== w[8] || b[9] !== w[9]) { m |= 32; o.push(b[8], b[9]); } if (b[5] !== w[5]) { m |= 64; o.push(b[5]); }
      T.was = b; if (!m) { if (++T.run === 64) { T.out.push(63); T.run = 0; } return; } if (T.run) { T.out.push(T.run - 1); T.run = 0; } if (m === 1 && dx >= -4 && dx < 4 && dy >= -4 && dy < 4) T.out.push(64 | (dx + 4) << 3 | (dy + 4)); else T.out.push(128 | m, ...o);
    },
    bytes: T => Uint8Array.from(T.run ? [...T.out, T.run - 1] : T.out),
    read(B) {   // -> ten bytes per update in one array; stops at the first damage
      const out = []; let w = BLANK.slice(), i = 0; const put = b => { out.push(...b); w = b; };
      while (i < B.length) { const t = B[i++]; if (t < 64) { for (let k = 0; k <= t; k++) put(follow(w)); continue; }
        const b = w.slice(); if (t < 128) { b[0] += (t >> 3 & 7) - 4; b[1] += (t & 7) - 4; [b[3], b[4]] = edges(w, b[0], b[1], b[2]); b[6] = b[7] = NONE; if (b[0] < 0 || b[1] < 0) break; put(b); continue; }
        if (t & 1) { b[0] += (B[i] >> 4) - 8; b[1] += (B[i++] & 15) - 8; } if (t & 2) { b[0] = B[i++]; b[1] = B[i++]; } if (t & 4) b[2] = B[i++]; [b[3], b[4]] = edges(w, b[0], b[1], b[2]); if (t & 8) { b[3] = B[i++]; b[4] = B[i++]; } b[6] = b[7] = NONE; if (t & 16) { b[6] = B[i++]; b[7] = B[i++]; } if (t & 32) { b[8] = B[i++]; b[9] = B[i++]; } if (t & 64) b[5] = B[i++];
        if (i > B.length || b.some(v => v === undefined || v < 0 || v > 255)) break; put(b); }
      return Uint8Array.from(out);
    },
  };
})();
