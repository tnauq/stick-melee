// Recorded music (ROADMAP M3-AUD-06): the tracks that exist as files, pressed by `node tools/music/press.js <key>`.
//   v = raised with every new pressing (a new address, so that nobody hears the old one); lead = seconds of silence before the first beat; gain = loudness: every track sounds as loud as the others
//   bars = the parts and how long they are; first = where it begins; follow = what comes after a part; hot, top = the end is near: two bars of rush, then these in turn; calm = nobody hits anybody; leave = the parts it may leave for that
export const DISCS = {
  mainframe: { v: 2, bpm: 153, lead: 0.05, gain: 0.37, bars: { start: 8, groove: 16, break: 16, build: 8, climax: 16, second: 16, out: 8, rush: 2 }, first: 'start',
    follow: { start: 'groove', groove: 'break', break: 'build', build: 'climax', climax: 'second', second: 'out', out: 'groove', rush: 'climax' }, hot: 'rush', top: ['climax', 'second'], calm: 'break', leave: ['groove', 'out'] },
  forest: { v: 1, bpm: 108, lead: 0.05, gain: 0.4, bars: { start: 8, path: 16, flute: 16, hollow: 8, build: 8, dance: 16, dance2: 16, out: 8, rush: 2 }, first: 'start',
    follow: { start: 'path', path: 'flute', flute: 'hollow', hollow: 'build', build: 'dance', dance: 'dance2', dance2: 'out', out: 'path', rush: 'dance' }, hot: 'rush', top: ['dance', 'dance2'], calm: 'hollow', leave: ['path', 'flute', 'out'] },
  battlefield: { v: 1, bpm: 132, lead: 0.05, gain: 0.4, bars: { start: 8, theme: 16, song: 16, dawn: 8, march: 8, climax: 16, high: 16, out: 8, rush: 2 }, first: 'start',
    follow: { start: 'theme', theme: 'song', song: 'dawn', dawn: 'march', march: 'climax', climax: 'high', high: 'out', out: 'theme', rush: 'climax' }, hot: 'rush', top: ['climax', 'high'], calm: 'dawn', leave: ['theme', 'song', 'out'] },
  fd: { v: 1, bpm: 118, lead: 0.05, gain: 0.4, bars: { start: 8, drive: 16, hymn: 16, void: 8, rise: 8, climax: 16, orbit: 16, out: 8, rush: 2 }, first: 'start',
    follow: { start: 'drive', drive: 'hymn', hymn: 'void', void: 'rise', rise: 'climax', climax: 'orbit', orbit: 'out', out: 'drive', rush: 'climax' }, hot: 'rush', top: ['climax', 'orbit'], calm: 'void', leave: ['drive', 'hymn', 'out'] },
};
