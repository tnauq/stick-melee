// The recorded songs: what renders them (press.js) and how loud they come out. want = the part that sets the gain, its loudness (LUFS) and the highest peak (dB); tone = EQ over everything [type, Hz, Q, dB]; quality = the mp3's (3 if nothing is said, a higher number is a smaller file).
'use strict';
exports.SONGS_PRESSED = {
  mainframe: { render: o => o.hardParts('machine', o.only), want: { part: 'climax', lufs: -10, peak: -1.2 } },   // the CPU boss: hardstyle
  forest: { render: o => require('./songs/forest.js').render(o), tone: [['hi', 1900, 0.7, 5], ['bell', 300, 0.8, -1.5]], want: { part: 'dance', lufs: -11.5, peak: -1.2 }, quality: 4 },   // the Secret Forest: psychedelic trance
  battlefield: { render: o => require('./songs/battlefield.js').render(o), tone: [['hi', 2500, 0.7, 4]], want: { part: 'climax', lufs: -10.5, peak: -1.2 }, quality: 4 },   // Proving Grounds: drums, flute, zither, lute
  fd: { render: o => require('./songs/fd.js').render(o), tone: [['hi', 2600, 0.7, 4]], want: { part: 'climax', lufs: -10.5, peak: -1.2 }, quality: 4 },   // Last Stand: a night drive
  dreamfields: { render: o => require('./songs/dreamfields.js').render(o), tone: [['hi', 3000, 0.7, 2]], want: { part: 'feast', lufs: -11, peak: -1.2 }, quality: 4 },   // Dream Fields: a barn dance
  traintop: { render: o => require('./songs/traintop.js').render(o), tone: [['hi', 3000, 0.7, 2]], want: { part: 'chase', lufs: -10.5, peak: -1.2 }, quality: 4 },   // Train Top: a gallop on the roofs
  storyheights: { render: o => require('./songs/storyheights.js').render(o), tone: [['hi', 3000, 0.7, 2]], want: { part: 'ball', lufs: -10.5, peak: -1.2 }, quality: 4 },   // Story Heights: swing from an old record
  craneyard: { render: o => require('./songs/craneyard.js').render(o), tone: [['hi', 2800, 0.7, 4]], want: { part: 'drop', lufs: -10.5, peak: -1.2 }, quality: 4 },   // Crane Yard: big beats of iron
  arena: { render: o => require('./songs/arena.js').render(o), tone: [['hi', 3000, 0.7, 2]], want: { part: 'kickoff', lufs: -10.5, peak: -1.2 }, quality: 4 },   // Arena Shift: a marching band in a rave
  fountain: { render: o => require('./songs/fountain.js').render(o), tone: [['hi', 2600, 0.7, 5]], want: { part: 'night', lufs: -11.5, peak: -1.2 }, quality: 4 },   // Fountain Steps: a nocturne in twelve
  lavatemple: { render: o => require('./songs/lavatemple.js').render(o), tone: [['hi', 2800, 0.7, 4]], want: { part: 'burn', lufs: -10.5, peak: -1.2 }, quality: 4 },   // Lava Temple: bronze and dubstep
  isles: { render: o => require('./songs/isles.js').render(o), tone: [['hi', 3000, 0.7, 3]], want: { part: 'soar', lufs: -10.5, peak: -1.2 }, quality: 4 },   // Sky Isles: liquid drum and bass
  page: { render: o => require('./songs/page.js').render(o), tone: [['hi', 3000, 0.7, 1]], want: { part: 'glitch', lufs: -10.5, peak: -1.2 }, quality: 4 },   // The Blank Page: a games console and a pencil
  // M2-STG-14: the living stages; their musicians are in band/players.js
  windows: { render: o => require('./songs/windows.js').render(o), tone: [['hi', 5400, 0.7, 2], ['bell', 3200, 0.9, -1.5]], want: { part: 'shine', lufs: -10.5, peak: -1.2 }, quality: 5 },   // filtered house from Paris
  halfpipe: { render: o => require('./songs/halfpipe.js').render(o), tone: [['hi', 5400, 0.7, 2], ['bell', 3200, 0.9, -1.5]], want: { part: 'air', lufs: -10.2, peak: -1.2 }, quality: 5 },   // skate punk
  sushi: { render: o => require('./songs/sushi.js').render(o), tone: [['hi', 5400, 0.7, 2], ['bell', 3200, 0.9, -1.5]], want: { part: 'feast', lufs: -10.5, peak: -1.2 }, quality: 5 },   // disco from behind the counter
  aurora: { render: o => require('./songs/aurora.js').render(o), tone: [['hi', 5400, 0.7, 2], ['bell', 3200, 0.9, -1.5]], want: { part: 'storm', lufs: -11, peak: -1.2 }, quality: 5 },   // a throat singer, frame drums, deep machines
  hightide: { render: o => require('./songs/hightide.js').render(o), tone: [['hi', 5400, 0.7, 2], ['bell', 3200, 0.9, -1.5]], want: { part: 'flood', lufs: -10.5, peak: -1.2 }, quality: 5 },   // ska
  bonehall: { render: o => require('./songs/bonehall.js').render(o), tone: [['hi', 5400, 0.7, 2], ['bell', 3200, 0.9, -1.5]], want: { part: 'skull', lufs: -11, peak: -1.2 }, quality: 5 },   // acid jazz
  transformer: { render: o => require('./songs/transformer.js').render(o), tone: [['hi', 5400, 0.7, 2], ['bell', 3200, 0.9, -1.5]], want: { part: 'arc', lufs: -10, peak: -1.2 }, quality: 5 },   // industrial techno
  bamboo: { render: o => require('./songs/bamboo.js').render(o), tone: [['hi', 5400, 0.7, 2], ['bell', 3200, 0.9, -1.5]], want: { part: 'bend', lufs: -11, peak: -1.2 }, quality: 5 },   // a bamboo flute over a slow heavy beat
  lighthouse: { render: o => require('./songs/lighthouse.js').render(o), tone: [['hi', 5400, 0.7, 2], ['bell', 3200, 0.9, -1.5]], want: { part: 'storm', lufs: -10.8, peak: -1.2 }, quality: 5 },   // a shanty
  ferris: { render: o => require('./songs/ferris.js').render(o), tone: [['hi', 5400, 0.7, 2], ['bell', 3200, 0.9, -1.5]], want: { part: 'feast', lufs: -10.5, peak: -1.2 }, quality: 5 },   // Balkan brass
  dragon: { render: o => require('./songs/dragon.js').render(o), tone: [['hi', 5400, 0.7, 2], ['bell', 3200, 0.9, -1.5]], want: { part: 'fire', lufs: -10, peak: -1.2 }, quality: 5 },   // symphonic metal
  lift: { render: o => require('./songs/lift.js').render(o), tone: [['hi', 5400, 0.7, 2], ['bell', 3200, 0.9, -1.5]], want: { part: 'party', lufs: -10.5, peak: -1.2 }, quality: 5 },   // lift music and drum and bass
  market: { render: o => require('./songs/market.js').render(o), tone: [['hi', 5400, 0.7, 2], ['bell', 3200, 0.9, -1.5]], want: { part: 'neon', lufs: -10.8, peak: -1.2 }, quality: 5 },   // city pop
  toybox: { render: o => require('./songs/toybox.js').render(o), tone: [['hi', 5400, 0.7, 2], ['bell', 3200, 0.9, -1.5]], want: { part: 'riot', lufs: -10.5, peak: -1.2 }, quality: 5 },   // toy piano breakcore
  launchpad: { render: o => require('./songs/launchpad.js').render(o), tone: [['hi', 5400, 0.7, 2], ['bell', 3200, 0.9, -1.5]], want: { part: 'lift', lufs: -10.5, peak: -1.2 }, quality: 5 },   // electro
  theatre: { render: o => require('./songs/theatre.js').render(o), tone: [['hi', 5400, 0.7, 2], ['bell', 3200, 0.9, -1.5]], want: { part: 'show', lufs: -11, peak: -1.2 }, quality: 5 },   // a show tune
  pinball: { render: o => require('./songs/pinball.js').render(o), tone: [['hi', 5400, 0.7, 2], ['bell', 3200, 0.9, -1.5]], want: { part: 'multi', lufs: -10.4, peak: -1.2 }, quality: 5 },   // surf rock
  hothouse: { render: o => require('./songs/hothouse.js').render(o), tone: [['hi', 5400, 0.7, 2], ['bell', 3200, 0.9, -1.5]], want: { part: 'bloom', lufs: -10.8, peak: -1.2 }, quality: 5 },   // afrobeat
  chess: { render: o => require('./songs/chess.js').render(o), tone: [['hi', 5400, 0.7, 2], ['bell', 3200, 0.9, -1.5]], want: { part: 'middle', lufs: -10.8, peak: -1.2 }, quality: 5 },   // harpsichord hip-hop
  orrery: { render: o => require('./songs/orrery.js').render(o), tone: [['hi', 5400, 0.7, 2], ['bell', 3200, 0.9, -1.5]], want: { part: 'turn', lufs: -11.5, peak: -1.2 }, quality: 5 },   // a minimal orchestra
  clocktower: { render: o => require('./songs/clocktower.js').render(o), tone: [['hi', 5400, 0.7, 2], ['bell', 3200, 0.9, -1.5]], want: { part: 'noon', lufs: -10.4, peak: -1.2 }, quality: 5 },   // a harpsichord and a rock band in seven eight
  balloons: { render: o => require('./songs/balloons.js').render(o), tone: [['hi', 5400, 0.7, 2], ['bell', 3200, 0.9, -1.5]], want: { part: 'up', lufs: -11.5, peak: -1.2 }, quality: 5 },   // a whistled waltz
  ships: { render: o => require('./songs/ships.js').render(o), tone: [['hi', 5400, 0.7, 2], ['bell', 3200, 0.9, -1.5]], want: { part: 'broadside', lufs: -10.2, peak: -1.2 }, quality: 5 },   // folk metal
  // M3-AUD-02: between the fights
  title: { render: o => require('./songs/title.js').render(o), tone: [['hi', 3000, 0.7, 2]], want: { part: 'show', lufs: -11, peak: -1.2 }, quality: 5 },   // the menus: a funk band
  camp: { render: o => require('./songs/camp.js').render(o), tone: [['hi', 3200, 0.7, 1.5]], want: { part: 'stars', lufs: -14, peak: -1.2 }, quality: 4 },   // the camp of All-Star: a guitar by the fire
  training: { render: o => require('./songs/training.js').render(o), tone: [['hi', 2600, 0.7, 1]], want: { part: 'rain', lufs: -13, peak: -1.2 }, quality: 5 },   // training: a desk lamp and rain
  results: { render: o => require('./songs/results.js').render(o), tone: [['hi', 3000, 0.7, 2]], want: { part: 'vibes', lufs: -12, peak: -1.2 }, quality: 5 },   // the results: a bossa nova
  targets: { render: o => require('./songs/targets.js').render(o), tone: [['hi', 3000, 0.7, 2]], want: { part: 'fuego', lufs: -11, peak: -1.2 }, quality: 5 },   // Target Test: a rumba
  homerun: { render: o => require('./songs/homerun.js').render(o), tone: [['hi', 3000, 0.7, 2]], want: { part: 'stands', lufs: -11, peak: -1.2 }, quality: 5 },   // the Home-Run Contest: a ballpark
  multiman: { render: o => require('./songs/multiman.js').render(o), tone: [['hi', 3000, 0.7, 2]], want: { part: 'carnival', lufs: -10.5, peak: -1.2 }, quality: 5 },   // Multi-Man: a samba parade
};
