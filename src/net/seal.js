// Letters only the other side can read (M4-NET-06): the address of a player's connection is in them, and the post office is public. Every game makes a fresh pair of keys, both sides mix theirs (ECDH, P-256)
// and what comes out locks the letter (AES-GCM). A private game mixes its code in as well: whoever does not know it can neither read nor write a letter.
export const toText64 = B => { let s = ''; for (const b of B) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
export const fromText64 = t => Uint8Array.from(atob(String(t).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const KEY_CURVE = { name: 'ECDH', namedCurve: 'P-256' }, rawText = t => new TextEncoder().encode(t);
export async function newKeys() { const k = await crypto.subtle.generateKey(KEY_CURVE, false, ['deriveBits']); return { own: k.privateKey, pub: toText64(new Uint8Array(await crypto.subtle.exportKey('raw', k.publicKey))) }; }
export async function sealWith(own, pub, code = '') {   // -> { lock(bytes) -> text, unlock(text) -> bytes, or null when it was not meant for us }
  const other = await crypto.subtle.importKey('raw', fromText64(pub), KEY_CURVE, false, []), bits = await crypto.subtle.deriveBits({ name: 'ECDH', public: other }, own, 256), mix = await crypto.subtle.importKey('raw', bits, 'HKDF', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: rawText(code), info: rawText('stick-melee') }, mix, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  return {
    async lock(B) { const iv = crypto.getRandomValues(new Uint8Array(12)), C = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, B)), out = new Uint8Array(12 + C.length); out.set(iv); out.set(C, 12); return toText64(out); },
    async unlock(t) { try { const A = fromText64(t); return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: A.subarray(0, 12) }, key, A.subarray(12))); } catch (e) { return null; } },
  };
}
export async function codePlace(code) {   // where a private game listens: a name that follows from its code, slow to compute, so that nobody works back to the code
  const k = await crypto.subtle.importKey('raw', rawText(code), 'PBKDF2', false, ['deriveBits']); return toText64(new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: rawText('stick-melee room'), iterations: 120000 }, k, 96)));
}
