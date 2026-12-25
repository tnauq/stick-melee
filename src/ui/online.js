import { btn, screenHead } from './screens.js';
// The online screens (M4-NET-06): the hall (who has a game open, open one, enter a code) and the lobby (waiting for somebody, then the cards of everybody in the room around the stage). index.html fills them in and wires the buttons.
export const NET_ROWS = 20;
const twoLines = (id, b, words, cls = '') => btn(id, `<b>${b}</b><span>${words}</span>`, cls);
export function onlineHtml() {
  return screenHead('l-back', 'Online', '<span id="l-net"></span>' + btn('l-numbers', ''))
    + `<div class="l-ask" id="l-ask"><p>Your games connect <b>straight to each other</b>. There is no server in between, so there is nothing to pay and nothing to sign up for.</p><p>It also means that the other players' devices learn the <b>internet address (IP)</b> of yours, as with every direct connection. Nothing else about you is sent.</p>${btn('l-yes', 'Go online', 'big')}</div>`
    + `<div class="l-cols" id="l-hall"><div class="l-side">${twoLines('l-open', 'Open a game', 'Whoever is looking can join', 'big')}${twoLines('l-friend', 'Play with friends', 'A game with a code, not in the list')}${twoLines('l-code', 'Enter a code', 'Of a friend who has a game open')}${twoLines('l-hand', 'By hand', 'Pass an invitation on yourselves')}</div>`
    + `<div class="l-right"><h3>Open games</h3><div id="l-list"><div class="l-none" id="l-none"></div>${Array.from({ length: NET_ROWS }, (_, i) => `<button id="l-${i}" class="hidden"><canvas id="l-i${i}" width="150" height="112"></canvas><b id="l-n${i}"></b><span id="l-w${i}"></span><i id="l-z${i}"></i></button>`).join('')}</div></div></div><div id="l-note" aria-live="polite"></div>`;
}
export function onlineItems(asked) { return asked ? ['l-open', 'l-friend', 'l-code', 'l-hand', ...Array.from({ length: NET_ROWS }, (_, i) => 'l-' + i), 'l-numbers', 'l-back'] : ['l-yes', 'l-back']; }
export const ROOM_SIDES = { 2: [0, 2], 3: [0, 1, 2], 4: [0, 1, 2, 3] };   // (exact name) which of the four cards a room for two, three or four uses: two on the left of the stage, two on the right
const side = i => `<div class="j-side" id="b-side${i}"><canvas id="b-d${i}" width="320" height="300"></canvas>${btn('b-y' + i, '', 'b-team')}${btn('b-x' + i, 'x', 'b-away')}<b><span id="b-n${i}"></span><i id="b-s${i}"></i></b></div>`;
export function lobbyHtml(keys, names) {
  return screenHead('b-back', '<span id="b-head"></span>', '<span id="b-ping"></span>')
    + `<div class="b-wait" id="b-wait"><h3 id="b-title"></h3><div id="b-code"></div><div id="b-scan"><canvas id="b-qr" width="10" height="10"></canvas><span>Or scan it with a phone</span></div><p id="b-text"></p><div id="b-mail"></div><div class="row s-wrap">${btn('b-share', 'Share', 'big')}${btn('b-copy', 'Copy')}${btn('b-paste', '', 'big')}${btn('b-size', '')}${btn('b-seen', '')}</div></div>`
    + `<div class="b-room" id="b-room"><div class="j-vs b-vs" id="b-vs" data-n="2">${side(0)}${side(1)}<div class="j-mid"><span id="b-who"></span><canvas id="b-pic" width="320" height="180"></canvas>${btn('b-stage', '')}${btn('b-rules', '')}<div class="b-two">${btn('b-best', '')}${btn('b-teams', '')}${btn('b-places', '')}</div><p id="b-words"></p></div>${side(2)}${side(3)}</div>`
    + `<div id="b-grid">${keys.map((k, i) => `<button id="b-f-${k}" aria-label="${names[i]}"><canvas id="b-i-${k}" width="150" height="112"></canvas></button>`).join('')}</div><div class="row s-foot">${btn('b-alt', '')}${btn('b-ready', '', 'big')}${btn('b-delay', '')}${btn('b-watch', 'Watch')}</div></div>`;
}
export function lobbyItems(state, keys) { return state === 'room' ? ['b-ready', 'b-alt', ...keys.map(k => 'b-f-' + k), 'b-y0', 'b-stage', 'b-rules', 'b-best', 'b-teams', 'b-places', 'b-x1', 'b-x2', 'b-x3', 'b-delay', 'b-watch', 'b-back'] : ['b-share', 'b-copy', 'b-paste', 'b-size', 'b-seen', 'b-back']; }
