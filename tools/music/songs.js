// The recorded songs: what renders them (press.js) and how loud they come out. want = the part that sets the gain, its loudness (LUFS) and the highest peak (dB); tone = EQ over everything [type, Hz, Q, dB].
'use strict';
exports.SONGS_PRESSED = {
  mainframe: { render: o => o.hardParts('lavatemple', o.only), want: { part: 'climax', lufs: -10, peak: -1.2 } },   // the CPU boss: hardstyle
};
