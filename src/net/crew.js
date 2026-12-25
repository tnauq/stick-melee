// Who reaches whom in a room of up to four (M5-NET-02). Everybody has a line to the host, who has the number 0. The others get lines of their own to each other, so that what they press takes the shortest way; the few letters this takes go through the host.
// Until such a line is there, and where two networks let none through, the host passes on what they say and press. Nothing but the games themselves is needed for it.
//   H = { stuns, later(f, ms), word(from, object), fast(from, bytes) (one of the others says or presses something), turn() (somebody can be reached in another way than before) }
import { newLine } from './link.js';
import { fromText64, toText64 } from './seal.js';
export const PASS = 2, CREW_TRIES = 3;   // the first byte of a packet the host is to pass on: [PASS, to, from, the packet ...]; how often two of them try for a line of their own
export function newCrew(H) {
  const ways = new Map();   // number -> { X: a line that leads straight there (or null), tries }
  let me = 0, over = false;
  const direct = no => { const w = ways.get(no); return !!w && !!w.X && w.X.open; }, round = no => me > 0 && no > 0 && ways.has(no) && direct(0);
  function tell(no, o) { if (direct(no)) ways.get(no).X.say(o); else if (round(no)) ways.get(0).X.say({ t: 'via', no, o }); }   // something that must arrive
  function send(no, B) {   // presses
    if (direct(no)) { ways.get(no).X.send(B); return; } if (!round(no)) return; const C = new Uint8Array(B.length + 3); C[0] = PASS; C[1] = no; C[2] = me; C.set(B, 3); ways.get(0).X.send(C);
  }
  function heard(from, o) {   // the line to `from` says something: for us, or to be passed on
    if (o.t !== 'via') { if (o.t === 'sig') signal(from, o); else H.word(from, o); return; } if (!Number.isInteger(o.no) || !o.o || typeof o.o !== 'object' || o.o.t === 'via') return;
    if (me === 0) { if (o.no > 0 && o.no !== from && ways.has(o.no)) tell(o.no, { t: 'via', no: from, o: o.o }); } else if (from === 0 && o.no > 0 && ways.has(o.no)) heard(o.no, o.o);
  }
  function came(from, B) {   // the same for presses
    if (B[0] !== PASS) { H.fast(from, B); return; } if (B.length < 4) return; if (me === 0) { if (B[2] === from && B[1] !== from && B[1] > 0 && direct(B[1])) ways.get(B[1]).X.send(B); } else if (from === 0 && B[1] === me && ways.has(B[2])) H.fast(B[2], B.subarray(3));
  }
  function line(no) {   // a line of our own to one of the other guests
    const w = ways.get(no), X = newLine({ stuns: H.stuns, sure: o => { if (w.X === X) heard(no, o); }, fast: B => { if (w.X === X) came(no, B); }, open: () => { if (w.X === X) H.turn(); }, shut: () => { if (w.X !== X) return; w.X = null; H.turn(); if (!over && ways.get(no) === w && me > no) H.later(() => call(no), 2500); } });
    w.X = X; H.later(() => { if (w.X === X && !X.open) X.close('no way'); }, 20000); return X;
  }
  function call(no) {   // whoever came later asks
    const w = ways.get(no); if (over || !w || w.X || w.tries >= CREW_TRIES || !direct(0)) return; w.tries++; const X = line(no); X.offer().then(B => { if (w.X === X) tell(no, { t: 'sig', k: 'offer', s: toText64(B) }); }).catch(() => X.close('damaged'));
  }
  function signal(from, o) {
    const w = ways.get(from); if (over || !w || me === 0 || from === 0 || typeof o.s !== 'string' || o.s.length > 2000) return;
    if (o.k === 'offer' && from > me) { const old = w.X; w.X = null; if (old) old.close('left'); const X = line(from); try { X.answer(fromText64(o.s)).then(B => { if (w.X === X) tell(from, { t: 'sig', k: 'answer', s: toText64(B) }); }).catch(() => X.close('damaged')); } catch (e) { X.close('damaged'); } }
    else if (o.k === 'answer' && w.X && !w.X.open) { const X = w.X; try { X.accept(fromText64(o.s)).catch(() => X.close('damaged')); } catch (e) { X.close('damaged'); } }
  }
  return {
    tell, send, heard, came, get me() { return me; }, way: no => (direct(no) ? 'direct' : round(no) ? 'round' : ''),   // (exact name) how `no` can be reached now
    put(no, X) { const w = ways.get(no) || { X: null, tries: 0 }; w.X = X; ways.set(no, w); },   // there is a line to him already: the host's to each guest, a guest's to the host
    sit(no, all) {   // this side has the number `no`, and all these are in the room: lines to those who are new, none to those who have left
      me = no; for (const k of [...ways.keys()]) if (k !== me && !all.includes(k) && (me === 0 || k > 0)) this.drop(k); if (me <= 0) return;
      for (const k of all) if (k > 0 && k !== me && !ways.has(k)) { ways.set(k, { X: null, tries: 0 }); if (me > k) call(k); }
    },
    drop(no) { const w = ways.get(no); ways.delete(no); if (w && w.X && me > 0 && no > 0) { const X = w.X; w.X = null; X.close('left'); } },   // (the lines to the host belong to the hall)
    close() { over = true; for (const k of [...ways.keys()]) this.drop(k); },
  };
}
