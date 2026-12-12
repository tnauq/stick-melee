ITEM: M1-ART-02a
CHANGELOG:
- Added status effect visuals in drawStick for asleep (Zzz), frozen (ice box), stunned (sparks), buried (mound)
- TODO: section 210 M1-ART-02a passes
- Deviation: none
<<<<<<< SEARCH
  // Dizzy stars after a shield break
  if (p.action && p.action.type === 'shieldbreak') {
=======
    // M1-ART-02a: status effect visuals (shapes, not colour only)
    const st = p.action ? p.action.type : null;
    if (st === 'asleep') { ctx.save(); ctx.fillStyle = '#ffffff'; ctx.font = 'bold 14px monospace'; for (let i = 0; i < 3; i++) { const k = (t * 0.02 + i / 3) % 1; ctx.globalAlpha = 1 - k; ctx.fillText('Z', p.x + 14 + k * 16, p.y - 70 + leg.drop - k * 30); } ctx.restore(); }
    if (st === 'frozen') { ctx.save(); ctx.fillStyle = 'rgba(191, 239, 255, 0.35)'; ctx.strokeStyle = '#bfefff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.rect(p.x - 24, p.y - 80 + leg.drop, 48, 120); ctx.fill(); ctx.stroke(); ctx.restore(); }
    if (st === 'stunned') { ctx.save(); ctx.fillStyle = '#fff7a0'; for (let i = 0; i < 4; i++) { const a = t * 0.3 + i * Math.PI / 2; ctx.fillRect(p.x + Math.cos(a) * 16 - 1.5, p.y - 72 + leg.drop + Math.sin(a) * 5 - 1.5, 3, 3); } ctx.restore(); }
    if (st === 'buried') { ctx.save(); ctx.fillStyle = '#6b4a2b'; ctx.fillRect(p.x - 28, p.y + 34, 56, 8); ctx.restore(); }
  // Dizzy stars after a shield break
  if (p.action && p.action.type === 'shieldbreak') {
>>>>>>> REPLACE
