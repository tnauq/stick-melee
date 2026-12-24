// A stand-in for the free public MQTT offices of src/data/relays.js (reviewer tool, M4-NET-06): tools/browser-check.js answers the page's WebSockets with it, so that two pages can find each other without a network.
// relayStub() -> a handler for Playwright's routeWebSocket; all sockets that go through the same handler hear each other.
function relayStub() {
  const all = new Set();
  return ws => {
    const me = { ws, topics: new Set() }, say = a => ws.send(Buffer.from(a)), text = (p, at) => p.subarray(at + 2, at + 2 + p.readUInt16BE(at)).toString(); let rest = Buffer.alloc(0); all.add(me); ws.onClose(() => all.delete(me));
    ws.onMessage(m => {
      rest = Buffer.concat([rest, Buffer.from(m)]);
      while (rest.length > 1) {
        let n = 0, k = 1, j = 1, d; do { d = rest[j++]; n += (d & 127) * k; k *= 128; } while (d & 128); if (j + n > rest.length) break; const kind = rest[0] >> 4, p = rest.subarray(j, j + n), whole = rest.subarray(0, j + n); rest = rest.subarray(j + n);
        if (kind === 1) say([0x20, 2, 0, 0]); else if (kind === 8) { me.topics.add(text(p, 2)); say([0x90, 3, p[0], p[1], 0]); } else if (kind === 10) { me.topics.delete(text(p, 2)); say([0xb0, 2, p[0], p[1]]); } else if (kind === 12) say([0xd0, 0]); else if (kind === 3) for (const q of all) if (q.topics.has(text(p, 0))) q.ws.send(Buffer.from(whole));
      }
    });
  };
}
module.exports = { relayStub };
