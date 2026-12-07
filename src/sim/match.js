// Stick Melee match flow (pure-module migration)
export function startMatch(playersOrOpts = []) {
  const players = Array.isArray(playersOrOpts) ? playersOrOpts : (playersOrOpts.players || []);
  if (players && players.forEach) {
    players.forEach(p => {
      p.hp = 0;
      p.stocks = 4;
      p.x = p.id === 0 ? 400 : 1200;
      p.y = 500;
    });
  }
  return { matchState: 'playing', frame: 0, players };
}

export function respawn(p) {
  p.hp = 0;
  p.invincible = 120;
  p.x = 800;
  p.y = 200;
  p.vx = 0;
  p.vy = 0;
}

export function showOver(winner) {
  return { matchState: 'over', winner };
}
