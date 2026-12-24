// The recorded songs: what renders them (press.js) and how loud they come out. want = the part that sets the gain, its loudness (LUFS) and the highest peak (dB); tone = EQ over everything [type, Hz, Q, dB]; quality = the mp3's (3 if nothing is said, a higher number is a smaller file).
'use strict';
exports.SONGS_PRESSED = {
  mainframe: { render: o => o.hardParts('machine', o.only), want: { part: 'climax', lufs: -10, peak: -1.2 } },   // the CPU boss: hardstyle
  forest: { render: o => require('./songs/forest.js').render(o), tone: [['hi', 1900, 0.7, 5], ['bell', 300, 0.8, -1.5]], want: { part: 'dance', lufs: -11.5, peak: -1.2 }, quality: 4 },   // the Secret Forest: psychedelic trance
  battlefield: { render: o => require('./songs/battlefield.js').render(o), tone: [['hi', 2500, 0.7, 4]], want: { part: 'climax', lufs: -10.5, peak: -1.2 }, quality: 4 },   // Proving Grounds: drums, flute, zither, lute
  fd: { render: o => require('./songs/fd.js').render(o), tone: [['hi', 2600, 0.7, 4]], want: { part: 'climax', lufs: -10.5, peak: -1.2 }, quality: 4 },   // Last Stand: a night drive
};
