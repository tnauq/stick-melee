// The room where the music can be heard.
import { STAGE_KEYS } from '../sim/tables.js';
import { DISCS } from '../data/discs.js';
import { MUSIC_NAMES, MUSIC_VOLS } from '../data/songs.js';
import { STAGES } from '../data/stages.js';
import { settings } from '../sim/world.js';
import { MUSIC, SFX } from '../audio/sound.js';
import { NOISES, partWords, ROOM_MOODS, SIDE_TRACKS } from './jukebox.js';
import { $, bindTap } from './page.js';
import { isOpen } from './saves.js';
import { openScreen, refreshScreen } from './rooms.js';
import { fighterPic } from './pictures.js';

// The sound room (M3-UI-09): a tap plays, a second one stops. What a player has not found yet can be heard, not seen.
export let roomTrack = null, roomMood = 0;   // what plays there (null = nothing was picked), which of ROOM_MOODS it follows
export function roomTrackTo(v) { return (roomTrack = v); }
export function showRoom() {   // (exact name) refreshScreen's part for this screen
  const T = (id, t) => { const e = $(id); if (e) e.textContent = t; }, on = (id, k) => { const e = $(id); if (e && e.classList) e.classList[k === roomTrack ? 'add' : 'remove']('cur'); }; T('z-mood', ROOM_MOODS[roomMood][0]); T('z-vol', 'Music: ' + (MUSIC_NAMES[settings.music] || 'Off'));
  STAGE_KEYS.forEach(k => { if (!isOpen(k)) fighterPic('z-i-' + k, '?', 0, 1); T('z-n-' + k, isOpen(k) ? STAGES[k].name : '???'); T('z-w-' + k, DISCS[k] ? DISCS[k].words : ''); on('z-' + k, k); }); Object.keys(SIDE_TRACKS).forEach(k => on('z-' + k, k)); roomNow();
}
export function roomNow() {   // (exact name) the line that says what plays; every frame
  const k = roomTrack, D = k && DISCS[k], p = MUSIC.part(), e = $('z-now'), t = !settings.music ? 'The music is off.' : !k ? 'Tap a stage to hear its music, once more to stop it. It follows the fight: try the other moods.' : (SIDE_TRACKS[k] || (isOpen(k) ? STAGES[k].name : '???')) + (!D ? '' : p ? `: ${D.words}, ${D.bpm < 90 ? D.bpm * 2 : D.bpm} beats a minute. Now ${partWords(D, p)}.` : p === '' ? ': on its way ...' : ': the recording is out of reach, this is the old track.'); if (e && e.textContent !== t) e.textContent = t;
}
function playRoom(k) { roomTrack = roomTrack === k ? null : k; if (roomTrack) MUSIC.start(k); else MUSIC.stop(); refreshScreen(); }   // (exact name)
export function leaveRoom() { roomMood = 0; if (roomTrack === null) return; roomTrack = null; MUSIC.start('title'); }   // (exact name)
export function wireJukeroom() {   // once, when the page is there: its buttons and listeners
  bindTap('n-tracks', () => openScreen('tracks'));
  bindTap('z-back', () => openScreen('settings'));
  bindTap('z-mood', () => { roomMood = (roomMood + 1) % ROOM_MOODS.length; refreshScreen(); });
  bindTap('z-vol', () => { settings.music = ((settings.music | 0) + 1) % MUSIC_VOLS.length; refreshScreen(); });
  [...STAGE_KEYS, ...Object.keys(SIDE_TRACKS)].forEach(k => bindTap('z-' + k, () => playRoom(k)));
  NOISES.forEach(([, k, ...how], i) => bindTap('z-x' + i, () => SFX[k](...how)));
}
