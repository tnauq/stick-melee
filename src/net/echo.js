// What an online match shows and plays, once (M4-NET-01, M4-NET-12). Pure. When the match goes back and plays some updates again (src/net/rollback.js), most of what happens in them happened before:
// a sound that was already heard, a spark that was already seen, stays out; what is new comes late rather than never; what was heard and turns out not to have happened is taken back (`gone`).
export function newEcho(reach = 8, wait = 3) {   // reach = how many updates earlier or later the same thing may happen the second time; wait = how many updates the match goes on before what has not come again counts as never happened
  const EACH = ['age', 'hud'], name = ([type, args]) => type + ':' + (typeof args[0] === 'string' ? args[0] : '');
  let heard = [], loose = [];   // { k: update, n: name, e: the event that was shown }: shown; shown in updates that are being played again and not found there yet
  return {
    back(k) { loose = loose.concat(heard.filter(q => q.k >= k)); heard = heard.filter(q => q.k < k); },   // the match goes back to update k
    pass(events, k, again) {   // the events of update k -> those to show now
      const out = []; heard = heard.filter(q => q.k > k - 32); loose = loose.filter(q => q.k > k - 32);
      for (const e of events) {
        if (EACH.includes(e[0]) || (e[0] === 'music' && e[1][0] === 'tick')) { if (!again) out.push(e); continue; }   // once per picture, not once per update played
        const n = name(e), i = loose.findIndex(q => q.n === n && Math.abs(q.k - k) <= reach); let shown = e; if (i >= 0) shown = loose.splice(i, 1)[0].e; else out.push(e); heard.push({ k, n, e: shown });
      }
      return out;
    },
    gone(k) { const L = loose.filter(q => q.k + wait < k); if (L.length) loose = loose.filter(q => !L.includes(q)); return L.map(q => q.e); },   // the match stands at update k: the events that were shown on a wrong guess and did not happen
  };
}
