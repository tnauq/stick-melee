ITEM: M4-DET-02g
CHANGELOG:
- mulberry32 now stores state on the returned function as r.s so snapshots can read/write the stream
- TODO: M4-DET-02g: a seeded stream's whole state is one readable number, r.s
- Deviation: none
<<<<<<< SEARCH
function mulberry32(a) { return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }   // M4-DET-01a (exact name): small seeded PRNG, values in [0, 1)
=======
function mulberry32(a) { const r = () => { r.s = (r.s + 0x6D2B79F5) >>> 0; let t = r.s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; r.s = a >>> 0; return r; }   // M4-DET-01a (exact name): small seeded PRNG, values in [0, 1); M4-DET-02g (exact field): the stream's whole state is r.s, a uint32 a snapshot can save and set back
>>>>>>> REPLACE
