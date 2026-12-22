// The follow camera (ROADMAP M3-ENG-02, for the players that exist today): it zooms and pans to keep every living fighter in view.
// Presentation only: these functions read positions and return a view; the sim never reads the camera. A view = { x, y, h }: the world
// point at the centre of the screen and the world height the screen shows (its width is h x the screen's aspect ratio).
export const FOLLOW = {
  sideMargin: 200, topMargin: 165, bottomMargin: 64,   // world units kept free around the fighters
  minW: 760, minH: 428,   // closest zoom (ROADMAP: 900 x 506; tighter reads better with 2 fighters)
  grow: 1.3,              // how far past the stage's fixed view the camera may follow a launched fighter
  pan: 0.13, zoomOut: 0.17, zoomIn: 0.045,   // spring speeds per update: fast out (nobody is lost), slow back in
};
// The world rectangle the screen shows when the stage view V is fitted to it (the old fixed camera).
export function fitHeight(V, aspect) { return Math.max(V.h, V.w / aspect); }
// boxes: [{ x0, x1, y0, y1 }] to keep in view; V: the stage's fixed view { x, y, w, h }.
export function followTarget(boxes, V, aspect) {
  const mx = V.x + V.w / 2, my = V.y + V.h / 2, full = fitHeight(V, aspect);
  if (!boxes.length) return { x: mx, y: my, h: full };
  const x0 = Math.min(...boxes.map(b => b.x0)) - FOLLOW.sideMargin, x1 = Math.max(...boxes.map(b => b.x1)) + FOLLOW.sideMargin;
  const y0 = Math.min(...boxes.map(b => b.y0)) - FOLLOW.topMargin, y1 = Math.max(...boxes.map(b => b.y1)) + FOLLOW.bottomMargin;
  const maxH = full * FOLLOW.grow, h = Math.min(maxH, Math.max(y1 - y0, (x1 - x0) / aspect, FOLLOW.minH, FOLLOW.minW / aspect)), w = h * aspect;
  const keep = (c, size, mid, half) => size >= half * 2 ? mid : Math.max(mid - half + size / 2, Math.min(mid + half - size / 2, c));   // the view stays inside the grown stage view
  return { x: keep((x0 + x1) / 2, w, mx, maxH * aspect / 2), y: keep((y0 + y1) / 2, h, my, maxH / 2), h };
}
// One update of the critically damped springs; cam = { x, y, h, vx, vy, vh } is changed in place.
export function followStep(cam, to) {
  const spring = (k, v, w) => { cam[v] += (to[k] - cam[k]) * w * w - 2 * w * cam[v]; cam[k] += cam[v]; };
  spring('x', 'vx', FOLLOW.pan); spring('y', 'vy', FOLLOW.pan); spring('h', 'vh', to.h > cam.h ? FOLLOW.zoomOut : FOLLOW.zoomIn);
  return cam;
}
