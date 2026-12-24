// What becomes of somebody who leaves over the top (ROADMAP M3-ART-03b): three in four tumble away into the sky until only a twinkle is left, one in four comes back down against the glass of the screen.
// Pure functions of the time since the KO: index.html draws him with them. Nothing of the match waits for it: the stock is gone at once (koKind in index.html).
export const SKY = { star: 92, screen: 80, ping: 62, thud: 17, hold: 24 };   // updates: how long each lasts; when the star lights up; when he hits the glass and how long he sticks to it
const clamp = v => Math.max(0, Math.min(1, v));
export function skyAt(kind, t, W, H, x0) {   // x0 = where he crossed the top edge. -> { x, y: his middle in pixels, h: how tall he is as a share of H (0 = not there), turn, wide, tall, a: how solid, star: 0..1, crack: 0..1 }
  const from = Math.max(W * 0.14, Math.min(W * 0.86, x0));
  if (kind === 'star') {
    const u = clamp(t / SKY.ping), far = 1 - Math.pow(1 - u, 2.2), s = clamp((t - SKY.ping) / (SKY.star - SKY.ping));
    return { x: from + (W / 2 - from) * 0.34 * far, y: H * (-0.14 + 0.42 * far), h: t < SKY.ping ? 0.3 * Math.pow(1 - u, 1.35) + 0.012 : 0, turn: t * 0.1, wide: 1, tall: 1, a: 1, star: t >= SKY.ping ? 1 - s : 0, crack: 0 };
  }
  const x = from + (W / 2 - from) * 0.5, u = clamp(t / SKY.thud), off = clamp((t - SKY.thud - SKY.hold) / (SKY.screen - SKY.thud - SKY.hold)), after = Math.max(0, t - SKY.thud), jolt = t >= SKY.thud ? Math.exp(-after * 0.22) : 0;
  return { x: from + (x - from) * u, y: H * (t < SKY.thud ? -0.25 + 0.61 * u * u : 0.36 + 0.0009 * after + 0.55 * off * off), h: t < SKY.thud ? 0.14 + 0.4 * u * u * u : 0.54, turn: t < SKY.thud ? (1 - u) * -5 : 0.1 + 0.3 * off * off, wide: 1 + 0.2 * jolt, tall: 1 - 0.16 * jolt, a: 1 - off * off, star: 0, crack: t >= SKY.thud ? 1 - clamp(after / 46) : 0 };
}
export function crackLines(n = 9) {   // where the glass breaks: [angle, length as a share of his height, a bend]; always the same, so nothing has to be remembered
  return Array.from({ length: n }, (_, i) => [i / n * 6.283 + 0.35 * Math.sin(i * 5.1), 0.42 + 0.26 * Math.abs(Math.sin(i * 2.7 + 1)), 0.3 * Math.sin(i * 3.3)]);
}
