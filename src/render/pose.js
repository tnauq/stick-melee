// Stick Melee pose and limb helpers (remaining 22 extract)
export function armTarget(p, side) {
  // Simplified from original
  return { x: p.x + side * 20, y: p.y - 10 };
}

export function armJoints(p, side) {
  return [{ x: p.x, y: p.y - 15 }, { x: p.x + side * 15, y: p.y - 5 }];
}

export function drawArm(ctx, p, side) {
  const j = armJoints(p, side);
  ctx.beginPath();
  ctx.moveTo(j[0].x, j[0].y);
  ctx.lineTo(j[1].x, j[1].y);
  ctx.stroke();
}

export function legTarget(p, side) {
  return { x: p.x + side * 10, y: p.y + 20 };
}

export function legJoints(p, side) {
  return [{ x: p.x, y: p.y }, { x: p.x + side * 8, y: p.y + 15 }];
}

export function drawLeg(ctx, p, side) {
  const j = legJoints(p, side);
  ctx.beginPath();
  ctx.moveTo(j[0].x, j[0].y);
  ctx.lineTo(j[1].x, j[1].y);
  ctx.stroke();
}

export function actionPose(p) {
  return p.pose || 'idle';
}

export function shade(ctx, color) {
  ctx.strokeStyle = color;
}

export function handWorld(p, side) {
  return { x: p.x + side * 25, y: p.y - 8 };
}

export function footWorld(p, side) {
  return { x: p.x + side * 12, y: p.y + 25 };
}

export function feetWorld(p) {
  return [footWorld(p, 1), footWorld(p, -1)];
}

export function plantFoot(p, side) {
  return footWorld(p, side);
}

export function solveLeg(p, side) {
  return legJoints(p, side);
}

export function updateTrail(p) {
  if (!p.trail) p.trail = [];
  p.trail.push({ x: p.x, y: p.y, life: 10 });
  p.trail = p.trail.filter(t => t.life > 0);
}
