export const SAVE_KEYS = { settings: 'sm.settings', save: 'sm.save', profiles: 'sm.profiles' };   // M3-SAVE-01a (exact); sm.save / sm.profiles are filled by later parts
export const SETTINGS_DEFAULTS = { p1: 'stick', p2: 'stick', level: 1, blood: true, sound: true, players: 1, stage: 'battlefield', padLayout: 'gc', music: 1, settingsVersion: 1, tapJump: true, inputDisplay: true, flashes: 'normal', shake: 100, quality: 'high', keyboardScheme: 'brawlhalla' };   // M3-ART-04a: quality 'high' | 'low' | 'auto'
export const SAVE_STATS = ['played', 'wins', 'kos', 'falls', 'sds', 'dealt', 'taken', 'secs', 'lcTry', 'lcOk', 'techTry', 'techOk'];   // M3-STAT-01c M3-STAT-01d
export const PROFILE_MAX = 10;
export const STAR_KEY = 'sm.star';   // M5-MODE-03: the running All-Star
export const PLANS_KEY = 'sm.plans';   // M5-STG-01: the stages one has built
export const TOUR_KEY = 'sm.tour';   // M2-ENG-01at: the running Classic tour (saveTour / the line that reads it at boot)
