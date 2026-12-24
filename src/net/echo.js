// What an online match shows and plays, once (M4-NET-01, M4-NET-12). Pure. When the match goes back and plays some updates again (src/net/rollback.js), most of what happens in them happened before:
// a sound that was already heard, a spark that was already seen, stays out; what is new comes late rather than never; what was heard and turns out not to have happened cannot be taken back.
export function newEcho(reach = 8) {   // reach = how many updates earlier or later the same thing may happen the second time
  const EACH = ['age', 'hud'], name = ([type, args]) => type + ':' + (typeof args[0] === 'string' ? args[0] : '');
  let heard = [], loose = [];   // { k: update, n: name }: shown; shown in updates that are being played again and not found there yet
  return {
    back(k) { loose = loose.concat(heard.filter(q => q.k >= k)); heard = heard.filter(q => q.k < k); },   // the match goes back to update k
    pass(events, k, again) {   // the events of update k -> those to show now
      const out = []; heard = heard.filter(q => q.k > k - 32); loose = loose.filter(q => q.k > k - 32);
      for (const e of events) {
        if (EACH.includes(e[0]) || (e[0] === 'music' && e[1][0] === 'tick')) { if (!again) out.push(e); continue; }   // once per picture, not once per update played
        const n = name(e), i = loose.findIndex(q => q.n === n && Math.abs(q.k - k) <= reach); if (i >= 0) loose.splice(i, 1); else out.push(e); heard.push({ k, n });
      }
      return out;
    },
  };
}
