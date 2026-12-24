// Music for every stage and mode (ROADMAP M3-AUD-02), written as scores; src/audio/song.js arranges them into whole tracks (kick and reverse bass, riff, break, build-up, climax).
//   bpm; key ('Am' minor, 'G' major); form = which parts in which order (FORMS in song.js, none = hard); chords = one per bar, A for the first tune, B for the second
//   tune: 8 bars each, note:length in sixteenths ('-' = silence); riff = what the screech plays between the tunes, in semitones above the key note
const STOMP = ['0:2 -:1 0:2 -:1 3:2 0:2 -:2 -2:2 0:2', '0:2 -:1 0:2 -:1 7:2 5:2 3:2 5:2 3:2', '0:2 -:1 0:2 -:1 3:2 0:2 -:2 -2:2 0:2', '0:2 -:1 3:2 -:1 5:2 7:4 10:2 7:2'];
const BOUNCE = ['0:2 -:1 0:2 -:1 4:2 0:2 -:2 -3:2 0:2', '0:2 -:1 0:2 -:1 7:2 4:2 2:2 4:2 2:2', '0:2 -:1 0:2 -:1 4:2 0:2 -:2 -3:2 0:2', '0:2 -:1 4:2 -:1 7:2 9:4 7:2 4:2'];
const CHANT = ['0:3 0:3 3:2 0:3 -2:3 0:2', '0:3 0:3 5:2 3:3 2:3 -2:2', '0:3 0:3 3:2 0:3 -2:3 0:2', '0:3 3:3 5:2 7:5 5:3'], GALLOP = ['0:2 0:1 0:1 3:2 0:2 -:2 -2:2 0:2 3:2', '0:2 0:1 0:1 5:2 3:2 -:2 2:2 -2:2 0:2', '0:2 0:1 0:1 3:2 0:2 -:2 -2:2 0:2 3:2', '0:2 0:1 0:1 7:2 5:2 3:2 5:2 7:2 10:2'];
export const TRACKS = {
  title: { bpm: 150, key: 'Dm', form: 'title', riff: STOMP, chords: { A: 'Dm Dm Bb Bb F F C A', B: 'Dm Bb F C Dm Bb Gm A' }, tune: {
    A: ['d5:6 a4:2 d5:4 e5:4', 'f5:8 e5:4 d5:4', 'd5:6 c5:2 bb4:4 c5:4', 'd5:10 -:2 f5:4', 'a5:6 g5:2 f5:4 g5:4', 'a5:8 c6:4 a5:4', 'g5:6 f5:2 e5:4 g5:4', 'e5:6 d5:2 c#5:4 e5:4'],
    B: ['a5:3 a5:3 bb5:2 a5:3 f5:3 g5:2', 'f5:3 f5:3 g5:2 f5:3 d5:3 e5:2', 'c5:3 f5:3 a5:2 c6:5 a5:3', 'g5:6 a5:2 g5:4 e5:4', 'a5:3 a5:3 bb5:2 a5:3 d6:3 c6:2', 'bb5:6 a5:2 g5:4 f5:4', 'g5:3 a5:3 bb5:2 d6:5 bb5:3', 'a5:4 g5:4 e5:4 c#5:4'] } },
  select: { bpm: 148, key: 'Dm', form: 'light', chords: { A: 'Dm Dm Bb Bb C C A A', B: 'Dm Dm Bb Bb C C A A' }, tune: {
    A: ['d5:2 f5:2 a5:3 f5:3 d5:2 e5:4', 'f5:3 e5:3 d5:2 a4:8', 'd5:2 f5:2 bb5:3 f5:3 d5:2 f5:4', 'a5:3 g5:3 f5:2 d5:8', 'c5:2 e5:2 g5:3 e5:3 c5:2 e5:4', 'g5:3 f5:3 e5:2 c5:8', 'c#5:2 e5:2 a5:3 e5:3 c#5:2 e5:4', 'a4:3 b4:3 c#5:2 e5:8'],
    B: ['a5:6 f5:2 d5:4 f5:4', 'a5:8 g5:4 f5:4', 'f5:6 d5:2 bb4:4 d5:4', 'f5:8 d5:4 f5:4', 'g5:6 e5:2 c5:4 e5:4', 'g5:8 e5:4 g5:4', 'a5:6 e5:2 c#5:4 e5:4', 'a5:12 -:4'] } },
  battlefield: { bpm: 155, key: 'Am', riff: STOMP, chords: { A: 'Am Am F F C C G E', B: 'Am F C G Am F Dm E' }, tune: {
    A: ['e5:3 e5:3 f5:2 e5:3 c5:3 d5:2', 'e5:6 c5:2 a4:4 b4:2 c5:2', 'c5:3 c5:3 d5:2 c5:3 a4:3 b4:2', 'c5:6 a4:2 f5:4 e5:2 f5:2', 'g5:3 g5:3 a5:2 g5:3 e5:3 f5:2', 'g5:6 e5:2 c5:4 d5:2 e5:2', 'd5:3 d5:3 e5:2 d5:3 b4:3 c5:2', 'b4:6 c5:2 b4:4 g#4:4'],
    B: ['a5:6 g5:2 e5:5 c5:3', 'f5:6 e5:2 c5:5 a4:3', 'e5:3 g5:3 c6:2 b5:5 g5:3', 'd5:6 g5:2 b5:8', 'c6:6 b5:2 a5:5 e5:3', 'a5:3 g5:3 f5:2 c6:5 a5:3', 'd5:3 e5:3 f5:2 a5:5 f5:3', 'e5:4 g#5:4 b5:6 -:2'] } },
  fd: { bpm: 158, key: 'Em', riff: ['0:2 0:1 0:2 -1:1 0:2 3:2 -:2 2:2 0:2', '0:2 0:1 0:2 -5:1 -4:2 -5:2 -:2 -1:2 2:2', '0:2 0:1 0:2 -1:1 0:2 3:2 -:2 2:2 0:2', '0:2 0:1 0:2 3:1 7:2 6:2 3:2 2:2 -1:2'], chords: { A: 'Em Em C C Am Am B B', B: 'Em C G D Em C Am B' }, tune: {
    A: ['e5:2 e5:1 e5:2 d#5:1 e5:2 g5:3 f#5:3 e5:2', 'b4:6 d#5:2 e5:4 f#5:4', 'g5:2 g5:1 g5:2 f#5:1 g5:2 b5:3 a5:3 g5:2', 'e5:6 f#5:2 g5:4 a5:4', 'a5:2 a5:1 a5:2 g5:1 a5:2 c6:3 b5:3 a5:2', 'e5:6 g5:2 a5:4 c6:4', 'b5:3 a5:3 f#5:2 d#5:3 f#5:3 a5:2', 'b5:6 a5:2 f#5:4 d#5:4'],
    B: ['b5:6 a5:2 g5:5 f#5:3', 'g5:6 f#5:2 e5:5 c5:3', 'd5:3 g5:3 b5:2 d6:5 b5:3', 'a5:6 b5:2 a5:4 f#5:4', 'e6:6 d6:2 b5:5 g5:3', 'c6:3 b5:3 a5:2 g5:5 e5:3', 'a5:3 b5:3 c6:2 e6:5 c6:3', 'b5:4 a5:4 f#5:4 d#5:4'] } },
  dreamfields: { bpm: 151, key: 'G', riff: BOUNCE, chords: { A: 'G G D D Em Em C D', B: 'G D Em C G D C D' }, tune: {
    A: ['d5:3 g5:3 a5:2 b5:5 a5:3', 'g5:6 a5:2 b5:4 g5:4', 'a5:3 a5:3 b5:2 a5:5 f#5:3', 'd5:6 e5:2 f#5:4 a5:4', 'g5:3 g5:3 a5:2 b5:5 g5:3', 'e5:6 f#5:2 g5:4 b5:4', 'c6:3 b5:3 a5:2 g5:5 e5:3', 'a5:6 g5:2 f#5:4 d5:4'],
    B: ['b5:6 g5:2 d5:4 g5:4', 'a5:6 f#5:2 d5:4 f#5:4', 'g5:6 b5:2 e5:4 g5:4', 'c6:6 b5:2 g5:8', 'd6:6 b5:2 g5:4 b5:4', 'a5:6 b5:2 a5:4 f#5:4', 'e5:3 g5:3 c6:2 b5:5 g5:3', 'a5:4 b5:4 a5:4 f#5:4'] } },
  storyheights: { bpm: 152, key: 'F', riff: BOUNCE, chords: { A: 'F F Dm Dm Bb Bb C C', B: 'F C Dm Bb F C Bb C' }, tune: {
    A: ['c5:4 f5:4 a5:3 g5:3 f5:2', 'g5:6 f5:2 c5:8', 'd5:4 f5:4 a5:3 bb5:3 a5:2', 'f5:6 e5:2 d5:8', 'bb4:4 d5:4 f5:3 g5:3 f5:2', 'd5:6 f5:2 bb5:4 a5:4', 'g5:3 g5:3 a5:2 g5:3 e5:3 f5:2', 'g5:8 c5:4 e5:4'],
    B: ['a5:3 a5:3 c6:2 a5:3 f5:3 a5:2', 'g5:3 g5:3 a5:2 g5:3 e5:3 c5:2', 'f5:3 f5:3 a5:2 f5:3 d5:3 f5:2', 'bb5:6 a5:2 g5:4 f5:4', 'a5:3 c6:3 a5:2 f5:5 c5:3', 'e5:3 g5:3 c6:2 bb5:5 g5:3', 'f5:3 d5:3 f5:2 bb5:5 a5:3', 'g5:6 a5:2 g5:4 e5:4'] } },
  craneyard: { bpm: 156, key: 'C#m', riff: ['0:1 -:1 0:1 -:1 3:2 0:2 -:2 -2:2 0:2 3:2', '0:1 -:1 0:1 -:1 7:2 5:2 3:2 5:2 3:2 2:2', '0:1 -:1 0:1 -:1 3:2 0:2 -:2 -2:2 0:2 3:2', '12:1 -:1 12:1 -:1 10:2 7:2 5:2 7:2 3:2 5:2'], chords: { A: 'C#m C#m A A E E B G#', B: 'C#m A E B C#m A F#m G#' }, tune: {
    A: ['g#5:2 g#5:2 e5:2 g#5:2 f#5:2 e5:2 d#5:2 e5:2', 'c#5:4 e5:2 c#5:6 d#5:2 e5:2', 'e5:2 e5:2 c#5:2 e5:2 f#5:2 e5:2 d#5:2 c#5:2', 'a4:4 c#5:2 e5:6 f#5:2 g#5:2', 'b5:2 b5:2 g#5:2 b5:2 a5:2 g#5:2 f#5:2 g#5:2', 'e5:4 g#5:2 b5:6 a5:2 g#5:2', 'f#5:2 f#5:2 d#5:2 f#5:2 g#5:2 f#5:2 e5:2 d#5:2', 'g#5:4 f#5:2 d#5:2 c5:4 d#5:4'],
    B: ['c#6:6 b5:2 g#5:5 e5:3', 'a5:6 g#5:2 e5:5 c#5:3', 'g#5:3 g#5:3 b5:2 g#5:3 e5:3 f#5:2', 'f#5:6 g#5:2 f#5:4 d#5:4', 'c#6:3 c#6:3 d#6:2 c#6:3 g#5:3 b5:2', 'a5:6 b5:2 c#6:4 a5:4', 'f#5:3 g#5:3 a5:2 c#6:5 a5:3', 'g#5:4 d#5:4 c5:4 g#5:4'] } },
  arena: { bpm: 160, key: 'Gm', riff: CHANT, chords: { A: 'Gm Gm Eb Eb Bb Bb F D', B: 'Gm F Eb D Gm F Eb D' }, tune: {
    A: ['g4:2 bb4:2 d5:4 d5:3 c5:3 bb4:2', 'd5:6 bb4:2 g4:8', 'g4:2 bb4:2 eb5:4 eb5:3 d5:3 c5:2', 'bb4:6 c5:2 d5:4 eb5:4', 'f5:2 d5:2 f5:4 f5:3 eb5:3 d5:2', 'bb5:6 a5:2 f5:4 d5:4', 'c5:2 f5:2 a5:4 a5:3 g5:3 f5:2', 'f#5:6 g5:2 a5:4 d5:4'],
    B: ['bb5:3 bb5:3 a5:2 bb5:3 g5:3 d5:2', 'c6:3 a5:3 f5:2 a5:5 c6:3', 'bb5:3 g5:3 eb5:2 g5:5 bb5:3', 'a5:6 g5:2 f#5:4 a5:4', 'd6:3 d6:3 c6:2 bb5:3 g5:3 bb5:2', 'c6:3 c6:3 bb5:2 a5:3 f5:3 a5:2', 'g5:3 bb5:3 eb6:2 d6:5 bb5:3', 'a5:4 f#5:4 d5:4 f#5:4'] } },
  fountain: { bpm: 149, key: 'Cm', riff: ['0:2 3:2 7:2 12:2 10:2 7:2 3:2 7:2', '0:2 3:2 8:2 12:2 10:2 8:2 3:2 8:2', '0:2 3:2 7:2 12:2 10:2 7:2 3:2 7:2', '-1:2 2:2 7:2 11:2 7:2 5:2 2:2 -1:2'], chords: { A: 'Cm Cm Ab Ab Fm Fm G G', B: 'Cm Ab Eb Bb Cm Ab Fm G' }, tune: {
    A: ['g5:4 eb5:2 f5:2 g5:4 c6:4', 'bb5:4 ab5:2 g5:10', 'ab5:4 eb5:2 f5:2 ab5:4 c6:4', 'c6:6 bb5:2 ab5:4 eb5:4', 'f5:4 c5:2 eb5:2 f5:4 ab5:4', 'g5:4 f5:4 ab5:4 c5:4', 'd5:4 g5:2 ab5:2 g5:4 f5:4', 'd5:6 eb5:2 d5:4 b4:4'],
    B: ['c6:6 bb5:2 g5:5 eb5:3', 'ab5:6 g5:2 eb5:5 c5:3', 'bb5:3 bb5:3 c6:2 bb5:3 g5:3 ab5:2', 'f5:6 g5:2 f5:4 d5:4', 'eb6:6 d6:2 c6:5 g5:3', 'c6:3 bb5:3 ab5:2 eb5:5 c5:3', 'f5:3 g5:3 ab5:2 c6:5 ab5:3', 'g5:4 b5:4 d6:6 -:2'] } },
  traintop: { bpm: 161, key: 'F#m', riff: GALLOP, chords: { A: 'F#m F#m D D A A E C#', B: 'F#m E D C# F#m E D C#' }, tune: {
    A: ['c#5:2 c#5:1 c#5:1 f#5:4 e5:2 f#5:1 e5:1 c#5:4', 'a4:2 b4:1 c#5:1 b4:4 a4:2 g#4:2 f#4:4', 'd5:2 d5:1 d5:1 f#5:4 e5:2 f#5:1 e5:1 d5:4', 'd5:2 c#5:1 b4:1 a4:4 d5:2 e5:2 f#5:4', 'e5:2 e5:1 e5:1 a5:4 g#5:2 a5:1 g#5:1 e5:4', 'c#5:2 d5:1 e5:1 f#5:4 e5:2 c#5:2 e5:4', 'b4:2 b4:1 b4:1 e5:4 g#5:2 f#5:1 e5:1 b4:4', 'c#5:6 d5:2 c#5:4 f5:4'],
    B: ['a5:6 g#5:2 f#5:5 c#5:3', 'g#5:6 f#5:2 e5:5 b4:3', 'f#5:3 f#5:3 a5:2 d6:5 a5:3', 'g#5:6 a5:2 g#5:4 f5:4', 'c#6:3 c#6:3 d6:2 c#6:3 a5:3 f#5:2', 'b5:3 b5:3 c#6:2 b5:3 g#5:3 e5:2', 'a5:3 f#5:3 a5:2 d6:5 c#6:3', 'c#6:4 g#5:4 f5:4 c#5:4'] } },
  lavatemple: { bpm: 153, key: 'Fm', riff: ['0:3 1:3 0:2 -:2 0:2 1:2 3:2', '0:3 1:3 0:2 -:2 -2:2 0:2 1:2', '0:3 1:3 0:2 -:2 0:2 1:2 3:2', '7:3 5:3 3:2 1:3 0:3 -2:2'], chords: { A: 'Fm Fm Gb Gb Fm Fm Eb C', B: 'Fm Db Ab Eb Fm Db Bbm C' }, tune: {
    A: ['f5:3 f5:3 gb5:2 f5:5 c5:3', 'f5:6 eb5:2 c5:8', 'gb5:3 gb5:3 f5:2 gb5:5 db5:3', 'bb5:6 ab5:2 gb5:8', 'f5:3 f5:3 gb5:2 ab5:5 f5:3', 'c6:6 ab5:2 f5:4 c5:4', 'bb4:3 eb5:3 g5:2 bb5:5 g5:3', 'e5:6 f5:2 g5:4 c5:4'],
    B: ['ab5:3 ab5:3 bb5:2 c6:5 ab5:3', 'f5:3 ab5:3 db6:2 c6:5 ab5:3', 'eb5:3 ab5:3 c6:2 eb6:5 c6:3', 'bb5:6 ab5:2 g5:4 eb5:4', 'c6:6 bb5:2 ab5:4 f5:4', 'db6:6 c6:2 ab5:4 f5:4', 'db6:3 c6:3 bb5:2 f5:5 bb5:3', 'c6:4 g5:4 e5:4 c5:4'] } },
  training: { bpm: 146, key: 'C', form: 'light', chords: { A: 'C C Am Am F F G G', B: 'C C Am Am F F G G' }, tune: {
    A: ['e5:4 g5:4 c6:3 b5:3 g5:2', 'a5:6 g5:2 e5:8', 'c5:4 e5:4 a5:3 g5:3 e5:2', 'c5:12 -:4', 'f5:4 a5:4 c6:3 a5:3 f5:2', 'g5:6 f5:2 c5:8', 'd5:4 g5:4 b5:3 a5:3 g5:2', 'd5:12 -:4'],
    B: ['g5:6 e5:2 c5:4 e5:4', 'g5:8 e5:4 g5:4', 'c6:6 a5:2 e5:4 a5:4', 'c6:8 b5:4 a5:4', 'a5:6 f5:2 c5:4 f5:4', 'a5:8 g5:4 f5:4', 'g5:6 d5:2 b4:4 d5:4', 'g5:12 -:4'] } },
  results: { bpm: 154, key: 'C', form: 'party', chords: { A: 'C G Am F C G F G', B: 'C C Am Am F F G G' }, tune: {
    A: ['g5:3 g5:3 a5:2 g5:3 e5:3 c5:2', 'd5:3 g5:3 b5:2 d6:5 b5:3', 'c6:3 c6:3 b5:2 a5:3 e5:3 a5:2', 'a5:6 g5:2 f5:4 a5:4', 'g5:3 c6:3 e6:2 d6:5 c6:3', 'b5:6 a5:2 g5:4 d5:4', 'a5:3 c6:3 a5:2 f5:5 a5:3', 'g5:6 a5:2 b5:4 g5:4'],
    B: ['e5:6 g5:2 c6:8', 'c6:6 b5:2 g5:8', 'a5:6 e5:2 c5:4 e5:4', 'a5:12 -:4', 'f5:6 a5:2 c6:8', 'b5:6 a5:2 f5:8', 'g5:6 d5:2 b4:4 d5:4', 'g5:12 -:4'] } },
  targets: { bpm: 157, key: 'Bm', riff: STOMP, chords: { A: 'Bm Bm G G D D A F#', B: 'Bm G D A Bm G Em F#' }, tune: {
    A: ['f#5:2 b5:2 f#5:2 d5:2 f#5:3 e5:3 d5:2', 'e5:2 f#5:2 d5:2 b4:6 c#5:2 d5:2', 'd5:2 g5:2 d5:2 b4:2 d5:3 c#5:3 b4:2', 'a4:2 b4:2 d5:2 g5:6 a5:2 b5:2', 'a5:2 d6:2 a5:2 f#5:2 a5:3 g5:3 f#5:2', 'g5:2 a5:2 f#5:2 d5:6 e5:2 f#5:2', 'e5:2 a5:2 e5:2 c#5:2 e5:3 d5:3 c#5:2', 'c#5:4 f#5:4 a#5:4 c#6:4'],
    B: ['b5:6 a5:2 f#5:5 d5:3', 'g5:6 f#5:2 d5:5 b4:3', 'f#5:3 a5:3 d6:2 c#6:5 a5:3', 'e5:6 a5:2 c#6:4 e6:4', 'd6:6 c#6:2 b5:5 f#5:3', 'b5:3 a5:3 g5:2 d5:5 b4:3', 'e5:3 f#5:3 g5:2 b5:5 g5:3', 'f#5:4 a#5:4 c#6:6 -:2'] } },
  homerun: { bpm: 159, key: 'Bb', riff: BOUNCE, chords: { A: 'Bb Bb F F Gm Gm Eb F', B: 'Bb F Gm Eb Bb F Eb F' }, tune: {
    A: ['f5:3 bb5:3 d6:2 c6:5 bb5:3', 'bb5:6 a5:2 f5:8', 'a5:3 a5:3 bb5:2 a5:5 f5:3', 'c5:6 f5:2 a5:4 c6:4', 'bb5:3 g5:3 bb5:2 d6:5 bb5:3', 'g5:6 a5:2 bb5:4 g5:4', 'eb5:3 g5:3 bb5:2 g5:5 eb5:3', 'f5:4 a5:4 c6:6 -:2'],
    B: ['d6:6 c6:2 bb5:4 f5:4', 'c6:6 bb5:2 a5:4 f5:4', 'bb5:6 a5:2 g5:4 d5:4', 'g5:6 bb5:2 eb6:4 d6:4', 'd6:3 d6:3 c6:2 bb5:3 f5:3 bb5:2', 'a5:3 a5:3 c6:2 a5:3 f5:3 a5:2', 'g5:3 bb5:3 g5:2 eb5:5 g5:3', 'a5:4 c6:4 f5:4 a5:4'] } },
  multiman: { bpm: 162, key: 'Bbm', riff: GALLOP, chords: { A: 'Bbm Bbm Gb Gb Db Db Ab F', B: 'Bbm Gb Db Ab Bbm Gb Ebm F' }, tune: {
    A: ['f5:2 f5:1 f5:2 gb5:1 f5:2 db5:3 eb5:3 f5:2', 'bb4:6 c5:2 db5:4 eb5:4', 'db5:2 db5:1 db5:2 eb5:1 db5:2 bb4:3 c5:3 db5:2', 'gb5:6 f5:2 db5:4 bb4:4', 'ab5:2 ab5:1 ab5:2 bb5:1 ab5:2 f5:3 gb5:3 ab5:2', 'db6:6 c6:2 ab5:4 f5:4', 'eb5:2 eb5:1 eb5:2 f5:1 eb5:2 c5:3 db5:3 eb5:2', 'f5:6 gb5:2 a5:4 c6:4'],
    B: ['bb5:6 ab5:2 f5:5 db5:3', 'gb5:6 f5:2 db5:5 bb4:3', 'ab5:3 ab5:3 db6:2 c6:5 ab5:3', 'eb5:6 ab5:2 c6:4 eb6:4', 'db6:6 c6:2 bb5:5 f5:3', 'bb5:3 db6:3 bb5:2 gb5:5 bb5:3', 'eb5:3 gb5:3 bb5:2 eb6:5 bb5:3', 'a5:4 f5:4 c5:4 a5:4'] } },
};
TRACKS.machine = Object.assign({}, TRACKS.lavatemple, { steel: true });   // the CPU boss: the same tune, and in the break the machine keeps hammering
