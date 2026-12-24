// Recorded music (ROADMAP M3-AUD-06): the tracks that exist as files, pressed by `node tools/music/press.js <key>`.
//   v = raised with every new pressing (a new address, so that nobody hears the old one); lead = seconds of silence before the first beat; gain = loudness: every track sounds as loud as the others
//   bars = the parts and how long they are; first = where it begins; follow = what comes after a part; hot, top = the end is near: two bars of rush, then these in turn; calm = nobody hits anybody; leave = the parts it may leave for that
export const DISCS = {
  mainframe: { v: 1, bpm: 153, lead: 0.05, gain: 0.37, bars: { start: 8, groove: 16, break: 16, build: 8, climax: 16, second: 16, out: 8, rush: 2 }, first: 'start',
    follow: { start: 'groove', groove: 'break', break: 'build', build: 'climax', climax: 'second', second: 'out', out: 'groove', rush: 'climax' }, hot: 'rush', top: ['climax', 'second'], calm: 'break', leave: ['groove', 'out'] },
};
