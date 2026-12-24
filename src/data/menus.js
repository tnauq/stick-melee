export const MENU_ITEMS = {
  menu: ['m-start', 'm-setup', 'm-online', 'm-cup', 'm-solo', 'm-learn', 'm-training', 'm-records', 'm-replays', 'm-settings', 'm-credits', 'm-p1', 'm-players', 'm-p2', 'm-lvl', 'm-stage'],   // M3-UI-03: the list, then the match FIGHT! starts; everything else is in the settings (src/ui/home.js), the outfits are on X and Y
  paused: ['p-resume', 'p-restart', 'p-cpumode', 'p-show', 'p-play', 'p-fresh', 'p-tech', 'p-di', 'p-oos', 'p-rec', 'p-reset', 'p-save', 'p-load', 'p-step', 'p-pct', 'p-speed', 'p-input', 'p-boxes', 'p-help', 'p-photo', 'p-menu'],
  gameOver: ['o-rematch', 'o-menu'],
  controls: ['c-set', 'c-attack', 'c-special', 'c-jump', 'c-grab', 'c-shieldT', 'c-chargeT', 'c-autoLC', 'c-paddz', 'c-save', 'c-load', 'c-quality', 'c-reset', 'c-back'],   // M1-INP-02e: the pad-bindable rows (any set) M3-A11Y-04d
};
export const VOL_STEPS = [100, 75, 50, 25, 0];   // M3-AUD-04b (exact)
export const TRAVEL = { 36: 'Short', 48: 'Normal', 60: 'Long', 72: 'Very long' };   // px from the middle of the touch stick to full speed
