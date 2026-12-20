ITEM: M2-ENG-01l
CHANGELOG:
- moved MUSIC_VOLS, MUSIC_NAMES and SONGS into src/data/songs.js
- TODO: M2-ENG-01l: src/data/songs.js bundled, import present, SONGS hash matches, a match on Fountain Steps stays finite
- Deviation: none
FILE: src/data/songs.js
<<<<<<< SEARCH
=======
export const MUSIC_VOLS = [0, 0.3, 0.6], MUSIC_NAMES = ['Off', 'Low', 'High'];
export const SONGS = {   // MIDI note per 16th step, 0 = rest
  battlefield: { bpm: 132, bass: [45, 0, 57, 45, 43, 0, 55, 43, 41, 0, 53, 41, 43, 0, 50, 47], lead: [69, 0, 72, 0, 76, 0, 74, 72, 67, 0, 71, 0, 74, 0, 72, 71] },
  fd:          { bpm: 104, bass: [38, 0, 38, 45, 36, 0, 36, 43, 34, 0, 34, 41, 33, 0, 40, 45], lead: [62, 0, 0, 65, 64, 0, 0, 60, 62, 0, 65, 0, 69, 0, 67, 0] },
  title:       { bpm: 96,  bass: [40, 0, 47, 45, 43, 0, 41, 48, 40, 0, 45, 43, 47, 0, 41, 40], lead: [64, 0, 67, 0, 71, 69, 65, 0, 72, 0, 67, 64, 69, 0, 65, 67] },
};
>>>>>>> REPLACE
FILE: index.html
<<<<<<< SEARCH
<script type="module">
=======
<script type="module">
import { MUSIC_VOLS, MUSIC_NAMES, SONGS } from './src/data/songs.js';
>>>>>>> REPLACE
<<<<<<< SEARCH
const MUSIC_VOLS = [0, 0.3, 0.6], MUSIC_NAMES = ['Off', 'Low', 'High'];
const SONGS = {   // MIDI note per 16th step, 0 = rest
  battlefield: { bpm: 132, bass: [45, 0, 57, 45, 43, 0, 55, 43, 41, 0, 53, 41, 43, 0, 50, 47], lead: [69, 0, 72, 0, 76, 0, 74, 72, 67, 0, 71, 0, 74, 0, 72, 71] },
  fd:          { bpm: 104, bass: [38, 0, 38, 45, 36, 0, 36, 43, 34, 0, 34, 41, 33, 0, 40, 45], lead: [62, 0, 0, 65, 64, 0, 0, 60, 62, 0, 65, 0, 69, 0, 67, 0] },
  title:       { bpm: 96,  bass: [40, 0, 47, 45, 43, 0, 41, 48, 40, 0, 45, 43, 47, 0, 41, 40], lead: [64, 0, 67, 0, 71, 69, 65, 0, 72, 0, 67, 64, 69, 0, 65, 67] },
};
=======
// M2-ENG-01l: MUSIC_VOLS, MUSIC_NAMES and SONGS live in src/data/songs.js
>>>>>>> REPLACE
