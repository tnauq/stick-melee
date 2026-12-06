// Stick Melee particles / VFX (pure-module migration)
export function spawnHitParticles(x, y, angle, count = 8) {
  const parts = [];
  for (let i = 0; i < count; i++) {
    const a = (angle + (Math.random() - 0.5) * 60) * Math.PI / 180;
    parts.push({ x, y, vx: Math.cos(a) * 4, vy: Math.sin(a) * 4, life: 20 });
  }
  return parts;
}

export function updateParticles(particles) {
  return particles.map(p => ({ ...p, x: p.x + p.vx, y: p.y + p.vy, life: p.life - 1 })).filter(p => p.life > 0);
}
