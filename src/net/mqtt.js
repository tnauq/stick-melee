// A post office for open games (M4-NET-06): the few words of MQTT 3.1.1 that finding each other takes, over a WebSocket. The offices are free public ones (src/data/relays.js) that keep nothing here:
// a post reaches whoever listens at that moment. Anybody could listen, so nothing private goes out in the clear (src/net/seal.js), and a match itself never passes through them.
const mqBytes = new TextEncoder(), mqText = new TextDecoder();
const mqShort = n => [n >> 8 & 255, n & 255], mqWord = s => { const b = mqBytes.encode(s); return [...mqShort(b.length), ...b]; };
export function mqttPack(kind, { id = '', topic = '', body = '', n = 1, alive = 40 } = {}) {   // kind: 'hello' (first of all), 'post', 'read' (listen to a topic), 'stop', 'ping', 'bye'
  const wrap = (head, rest) => { const L = []; let v = rest.length; do { const d = v % 128; v = Math.floor(v / 128); L.push(v > 0 ? d | 128 : d); } while (v > 0); return Uint8Array.from([head, ...L, ...rest]); };
  if (kind === 'hello') return wrap(0x10, [...mqWord('MQTT'), 4, 2, ...mqShort(alive), ...mqWord(id)]);
  if (kind === 'post') return wrap(0x30, [...mqWord(topic), ...mqBytes.encode(body)]);
  if (kind === 'read') return wrap(0x82, [...mqShort(n), ...mqWord(topic), 0]);
  if (kind === 'stop') return wrap(0xa2, [...mqShort(n), ...mqWord(topic)]);
  return wrap(kind === 'ping' ? 0xc0 : 0xe0, []);
}
export function mqttReader(got) {   // feed it the bytes as they come, in whatever pieces: got({ kind, topic, body, code })
  let rest = new Uint8Array(0);
  return bytes => {
    const B = new Uint8Array(rest.length + bytes.length); B.set(rest); B.set(bytes, rest.length); let i = 0;
    while (i + 1 < B.length) {
      let n = 0, k = 1, j = i + 1, d; do { d = B[j++]; n += (d & 127) * k; k *= 128; } while (d & 128 && j < B.length && j < i + 5); if (d & 128 || j + n > B.length) break;
      const kind = B[i] >> 4, p = B.subarray(j, j + n), t = p[0] << 8 | p[1], q = B[i] & 6 ? 2 : 0;
      if (kind === 2) got({ kind: 'hello', code: p[1] }); else if (kind === 3) got({ kind: 'post', topic: mqText.decode(p.subarray(2, 2 + t)), body: mqText.decode(p.subarray(2 + t + q)) }); i = j + n;
    }
    rest = B.slice(i); if (rest.length > 65536) rest = new Uint8Array(0);
  };
}
// All the offices at once, as if they were one: a post goes to every one of them, and what comes in from several is told once.
// O = { urls, open(url) -> a WebSocket, id (of this side), heard(topic, body), state() (an office opened or closed) }
export function newPost(O) {
  const topics = new Set(), told = [], offices = O.urls.map(url => ({ url, ws: null, up: false, tries: 0, beat: null, wait: null })); let shut = false, n = 1;
  const send = (q, B) => { try { if (q.ws && q.ws.readyState === 1) q.ws.send(B); } catch (e) { /* it closes by itself */ } }, all = (kind, o) => offices.forEach(q => { if (q.up) send(q, mqttPack(kind, Object.assign({ n: n++ }, o))); });
  function call(q) {
    if (shut) return; q.tries++; let ws; try { ws = q.ws = O.open(q.url); } catch (e) { q.tries = 9; return; } ws.binaryType = 'arraybuffer';
    const read = mqttReader(m => {
      if (m.kind === 'hello') { if (m.code) { ws.close(); return; } q.up = true; q.tries = 0; topics.forEach(topic => send(q, mqttPack('read', { topic, n: n++ }))); O.state(); return; }
      const k = m.topic + ' ' + m.body; if (told.includes(k)) return; told.push(k); if (told.length > 80) told.shift(); O.heard(m.topic, m.body);
    });
    ws.onopen = () => { send(q, mqttPack('hello', { id: 'sm-' + O.id })); clearInterval(q.beat); q.beat = setInterval(() => send(q, mqttPack('ping')), 25000); };
    ws.onmessage = e => { if (typeof e.data !== 'string') read(new Uint8Array(e.data)); }; ws.onerror = () => {};
    ws.onclose = () => { if (q.ws !== ws) return; clearInterval(q.beat); q.up = false; q.ws = null; if (shut) return; if (q.tries < 4) q.wait = setTimeout(() => call(q), 1500 * q.tries); O.state(); };
  }
  offices.forEach(call);
  return {
    get up() { return offices.filter(q => q.up).length; }, get down() { return offices.every(q => !q.up && q.tries >= 4); },   // how many are open; none is, and none will be
    list: () => offices.map(q => ({ url: q.url, up: q.up })), wake() { offices.forEach(q => { q.tries = 0; if (!q.ws && !shut) { clearTimeout(q.wait); call(q); } }); },   // wake: this device was asleep; whatever closed meanwhile opens again
    read(topic) { topics.add(topic); all('read', { topic }); }, stop(topic) { topics.delete(topic); all('stop', { topic }); }, post(topic, body) { all('post', { topic, body }); },
    close() { shut = true; offices.forEach(q => { clearInterval(q.beat); clearTimeout(q.wait); send(q, mqttPack('bye')); try { if (q.ws) q.ws.close(); } catch (e) { /* closed already */ } q.ws = null; q.up = false; }); },
  };
}
