// Stick Melee action helpers (M2-ENG-01 deepen)
export function actionData(p, type) {
  const map = {
    roll: { dur: 20 },
    spotdodge: { dur: 15 },
    tech: { dur: 20 },
    getup: { dur: 30 },
    ledgegetup: { dur: 30 },
    ledgeroll: { dur: 40 },
    ledgeattack: { dur: 35 },
    shieldbreak: { dur: 120 },
    throw: { dur: 20 }
  };
  return map[type] || { dur: 20 };
}

export function startAction(p, type, opts = {}) {
  const data = actionData(p, type);
  p.action = { type, t: 0, dur: data.dur + (opts.extra || 0), ...opts };
  p.actionFrame = 0;
}

export function stepAction(p) {
  if (!p.action || !p.action.type) return;
  const a = p.action;
  a.t = (a.t || 0) + 1;
  switch (a.type) {
    case 'roll':
    case 'techroll': {
      const moving = a.t >= 3 && a.t <= (a.dur || 20) - 4;
      p.vx = moving ? (a.dir || 1) * 3.5 : 0;
      if (a.t >= (a.dur || 20)) p.facing = -(a.dir || 1);
      break;
    }
    case 'spotdodge':
    case 'tech':
    case 'getup':
      p.vx *= 0.5;
      break;
    case 'shieldbreak':
      p.vx = 0;
      p.vy = -1;
      break;
    case 'throw':
      // throw logic stub
      break;
  }
  if (a.t >= (a.dur || 20)) {
    p.action = null;
  }
}

export function releaseGrab(holder, launchVictim) {
  if (!holder.grabInfo) return;
  holder.grabInfo = null;
}

export function shieldBreak(p) {
  p.shielding = false;
  p.shieldHP = 0;
  startAction(p, 'shieldbreak');
  p.vx = 0;
  p.vy = -2;
}

export function throwData(p, kind) {
  return { dmg: 8, bkb: 40, angle: 45, kbg: 80 };
}
