ITEM: M3-HUD-01b
CHANGELOG:
- Added n-dmg setting row in Picture tab for damage numbers (Training/On/Off)
- TODO: M3-HUD-01b:
- Deviation: none
FILE: src/ui/home.js
<<<<<<< SEARCH
  ['picture', 'Picture', [['m-scene', '3D stages, or flat ones for old devices'], ['m-look', 'Anime, an old video tape, or plain'], ['m-cam', 'Follows the fighters, or shows the whole stage'], ['n-quality', 'Low draws fewer pixels; Auto decides by itself'], ['m-blood', 'Red drops when it hurts']]],
=======
  ['picture', 'Picture', [['m-scene', '3D stages, or flat ones for old devices'], ['m-look', 'Anime, an old video tape, or plain'], ['m-cam', 'Follows the fighters, or shows the whole stage'], ['n-quality', 'Low draws fewer pixels; Auto decides by itself'], ['m-blood', 'Red drops when it hurts'], ['n-dmg', 'Numbers over a fighter who is hit: in training, always, or never']]],
>>>>>>> REPLACE
FILE: index.html
<<<<<<< SEARCH
T('n-tap', 'Tap jump: ' + (S.tapJump === false ? 'Off' : 'On'));
=======
T('n-tap', 'Tap jump: ' + (S.tapJump === false ? 'Off' : 'On')); T('n-dmg', 'Damage numbers: ' + (S.dmgNumbers === true ? 'On' : S.dmgNumbers === false ? 'Off' : 'Training'));
>>>>>>> REPLACE
<<<<<<< SEARCH
bindTap('n-tap', () => { settings.tapJump = settings.tapJump === false; refreshScreen(); });
=======
bindTap('n-tap', () => { settings.tapJump = settings.tapJump === false; refreshScreen(); }); bindTap('n-dmg', () => { if (settings.dmgNumbers === undefined) settings.dmgNumbers = true; else if (settings.dmgNumbers) settings.dmgNumbers = false; else delete settings.dmgNumbers; refreshScreen(); });
>>>>>>> REPLACE
