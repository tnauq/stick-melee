import { screenHead } from './screens.js';
// What the game knows about whoever plays it (ROADMAP M4-REL-07). PRIVACY.md says the same in the same words; section 505 compares them.
export const PRIVACY = [
  ['In short', 'Stick Melee collects nothing about you. There is no account, no tracking, no statistics sent anywhere, no advertising, and no server of ours.'],
  ['What stays on your device', 'Your settings, records, name tags, replays and the music you have heard are kept by your browser on this device. Settings, App and saves, writes settings, records and names into a file or brings them back; clearing the data of this page in your browser deletes them.'],
  ['Crash reports', 'If the game breaks, it can keep a report on this device, and only if you allow it. A report says what went wrong, in which build, in which browser, and holds the match so far as a replay. It is never sent; you can save it as a file, or delete it.'],
  ['Playing online', 'An online match runs directly from device to device. The other player\'s device, and a program that somebody else runs there, can see the internet address (IP address) of yours, as you can see theirs. Nothing connects before you press Go online.'],
  ['Who helps two devices to meet', 'Free public relays (the list is in src/data/relays.js) pass on that a game is open: a made-up name, a fighter, the rules and a rough region. They, and the STUN servers of Google and Cloudflare that tell a device its own address, see your internet address while you are online. The two messages that connect two players are sealed, so that the relays cannot read them. A name tag goes only to somebody who came with your code or invitation.'],
  ['The page itself', 'The game is a page on GitHub Pages; GitHub sees your internet address when you load it, as any web host does. The announcer is your browser\'s own voice; some browsers fetch that voice from their maker, who then learns words like "Volt" and "Game!".'],
];
export function privacyHtml() { return screenHead('pv-back', 'Privacy') + `<div class="k-text">${PRIVACY.map(([h, t]) => `<p><b>${h}</b>${t}</p>`).join('')}</div>`; }
