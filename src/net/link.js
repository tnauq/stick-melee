// The line between two players (M4-NET-03): one WebRTC connection straight from device to device, with two channels: `fast` for the presses (a lost packet is not sent again, the next one carries the same news),
// `sure` for everything that must arrive (who plays whom, ready, leaving). STUN servers only say how the internet sees a device; there is no relay, so two networks that let nobody in cannot meet.
const lineHex = B => Array.from(B, b => b.toString(16).padStart(2, '0')), AT_HOME = 0, SEEN_AS = 1;
// What one side has to know about the other, in about 150 bytes instead of a page of SDP: name and password of the line, the fingerprint of its key, the addresses to try.
export function packLine(sdp) {
  const get = r => { const m = sdp.match(r); return m ? m[1] : ''; }, words = t => [t.length, ...Array.from(t, c => c.charCodeAt(0))], out = [1, ...words(get(/a=ice-ufrag:(\S+)/)), ...words(get(/a=ice-pwd:(\S+)/)), ...get(/a=fingerprint:sha-256 (\S+)/i).split(':').map(h => parseInt(h, 16))], L = [];
  for (const m of sdp.matchAll(/a=candidate:\S+ 1 udp \d+ (\S+) (\d+) typ (host|srflx)/gi)) { const A = packAddress(m[1]), port = +m[2]; if (A) L.push([(m[3].toLowerCase() === 'host' ? AT_HOME : SEEN_AS) | A[0] << 2, ...A[1], port >> 8, port & 255]); }
  const U = L.filter((q, i) => L.findIndex(p => p.join() === q.join()) === i).slice(0, 12); return Uint8Array.from([...out, U.length, ...U.flat()]);
}
function packAddress(a) {   // [form, bytes]: 0 = IPv4, 1 = IPv6, 2 = a name made for this visit (browsers hide the address inside the home network behind one)
  if (/^\d+(\.\d+){3}$/.test(a)) return [0, a.split('.').map(Number)]; const m = a.match(/^([0-9a-f-]{36})\.local$/i); if (m) return [2, m[1].replace(/-/g, '').match(/../g).map(h => parseInt(h, 16))];
  if (!a.includes(':')) return null; const [l, r] = a.split('::'), part = t => (t ? t.split(':') : []), x = part(l), y = part(r), w = a.includes('::') ? [...x, ...Array(Math.max(0, 8 - x.length - y.length)).fill('0'), ...y] : x; if (w.length !== 8) return null; return [1, w.flatMap(h => { const v = parseInt(h, 16); return [v >> 8, v & 255]; })];
}
export function unpackLine(B, type) {   // -> the SDP the browser wants; type: 'offer' | 'answer'; null = damaged
  let i = 1; const words = () => { const n = B[i++], t = String.fromCharCode(...B.subarray(i, i + n)); i += n; return t; }; if (B[0] !== 1) return null; const user = words(), pass = words(), print = lineHex(B.subarray(i, i + 32)).join(':').toUpperCase(); i += 32; const n = B[i++], L = [];
  if (!/^[\w+/=-]{4,256}$/.test(user) || !/^[\w+/=-]{22,256}$/.test(pass) || !(n <= 12)) return null;
  for (let k = 0; k < n; k++) {
    const h = B[i++], form = h >> 2, A = B.subarray(i, i += form === 0 ? 4 : 16), port = B[i] << 8 | B[i + 1]; i += 2; if (i > B.length || form > 2) return null; const x = lineHex(A), at = form === 0 ? A.join('.') : form === 1 ? Array.from({ length: 8 }, (_, j) => x[2 * j] + x[2 * j + 1]).join(':') : [x.slice(0, 4), x.slice(4, 6), x.slice(6, 8), x.slice(8, 10), x.slice(10)].map(q => q.join('')).join('-') + '.local';
    L.push(`a=candidate:${k + 1} 1 udp ${((h & 3) === AT_HOME ? 126 : 100) * 16777216 + (65535 - k) * 256 + 255} ${at} ${port} typ ${(h & 3) === AT_HOME ? 'host' : 'srflx raddr 0.0.0.0 rport 0'}`);
  }
  return ['v=0', 'o=- 1 2 IN IP4 127.0.0.1', 's=-', 't=0 0', 'a=group:BUNDLE 0', 'm=application 9 UDP/DTLS/SCTP webrtc-datachannel', 'c=IN IP4 0.0.0.0', ...L, 'a=ice-ufrag:' + user, 'a=ice-pwd:' + pass, 'a=ice-options:trickle', 'a=fingerprint:sha-256 ' + print, 'a=setup:' + (type === 'offer' ? 'actpass' : 'active'), 'a=mid:0', 'a=sctp-port:5000', 'a=max-message-size:262144', ''].join('\r\n');
}
// O = { stuns, open(), shut(why), fast(bytes), sure(object) } -> the line; offer() and answer(bytes) give the bytes for the other side, accept(bytes) takes its answer
export function newLine(O) {
  const pc = new RTCPeerConnection({ iceServers: O.stuns.length ? [{ urls: O.stuns }] : [] }), fast = pc.createDataChannel('fast', { negotiated: true, id: 0, ordered: false, maxRetransmits: 0 }), sure = pc.createDataChannel('sure', { negotiated: true, id: 1 }); let up = 0, over = false;
  const shut = why => { if (over) return; over = true; try { pc.close(); } catch (e) { /* closed already */ } O.shut(why); }; fast.binaryType = 'arraybuffer';
  for (const c of [fast, sure]) { c.onopen = () => { if (++up === 2 && !over) O.open(); }; c.onclose = () => shut(up === 2 ? 'gone' : 'no way'); }
  fast.onmessage = e => { if (!over && typeof e.data !== 'string') O.fast(new Uint8Array(e.data)); }; sure.onmessage = e => { if (over || typeof e.data !== 'string' || e.data.length > 20000) return; let o = null; try { o = JSON.parse(e.data); } catch (x) { /* not ours */ } if (o && typeof o === 'object') O.sure(o); };
  pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed') shut(up === 2 ? 'gone' : 'no way'); };
  const gathered = async describe => {   // the addresses: all of them, or what is there half a second after the internet has answered, or after 3 seconds
    let end; const ready = new Promise(ok => { end = ok; }), t = setTimeout(end, 3000); pc.onicecandidate = e => { if (!e.candidate) end(); else if (!O.stuns.length || /typ srflx/.test(e.candidate.candidate)) setTimeout(end, 500); }; pc.onicegatheringstatechange = () => { if (pc.iceGatheringState === 'complete') end(); };
    await pc.setLocalDescription(describe); if (pc.iceGatheringState !== 'complete') await ready; clearTimeout(t); return packLine(pc.localDescription.sdp);
  };
  return {
    async offer() { return gathered(await pc.createOffer()); },
    async answer(B) { const sdp = unpackLine(B, 'offer'); if (!sdp) throw new Error('damaged'); await pc.setRemoteDescription({ type: 'offer', sdp }); return gathered(await pc.createAnswer()); },
    async accept(B) { const sdp = unpackLine(B, 'answer'); if (!sdp) throw new Error('damaged'); if (pc.signalingState === 'have-local-offer') await pc.setRemoteDescription({ type: 'answer', sdp }); },
    get open() { return up === 2 && !over; }, send(B) { if (up === 2 && !over && fast.readyState === 'open' && fast.bufferedAmount < 60000) fast.send(B); }, say(o) { if (!over && sure.readyState === 'open') sure.send(JSON.stringify(o)); },
    close(why = 'left') { shut(why); },
  };
}
