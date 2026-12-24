// Goes into the head of the page that players get (tools/preload.js puts it there; in the repo index.html keeps its one script). The game is about 180 files: when one of them does not arrive, or files of two
// versions have met in some cache, the browser starts nothing at all and "Loading" would stay for ever (seen on 2026-12-24, right after a deploy). So everything is fetched anew, past every cache, and the page
// starts again: twice by itself, after that when somebody taps. A plain script on purpose: it has to work when no module does.
(function () {
  var KEY = 'sm.again', tries = 0, busy = false, asking = false, watch;
  try { tries = +sessionStorage.getItem(KEY) || 0; } catch (e) { tries = 2; }
  function ready() { var s = document.getElementById('start'); return !!s && s.classList.contains('ready'); }
  function say(t) { var w = document.getElementById('st-word'); if (w) w.textContent = t; }
  function count(n) { try { if (n) sessionStorage.setItem(KEY, String(n)); else sessionStorage.removeItem(KEY); } catch (e) { /* no storage: only a tap tries again */ } }
  function ask(t) { busy = false; asking = true; say(t); }
  function anew() {
    var L = [location.href.split('#')[0]].concat([].map.call(document.querySelectorAll('link[rel=modulepreload]'), function (e) { return e.href; }));
    return Promise.race([Promise.all(L.map(function (u) { return fetch(u, { cache: 'reload' }).then(function (a) { if (!a.ok) throw new Error(a.status); return a.arrayBuffer(); }); })), new Promise(function (_, no) { setTimeout(function () { no(new Error('slow')); }, 45000); })]);
  }
  function again() { busy = true; asking = false; say('Loading once more'); anew().then(function () { location.reload(); }, function () { ask(navigator.onLine === false ? 'No network. Tap to try again' : 'Not everything arrived. Tap to try again'); }); }
  function lost() { if (busy || asking || ready()) return; if (tries > 1) { ask('The game did not load. Tap to try again'); return; } busy = true; count(tries + 1); setTimeout(again, tries ? 4000 : 250); }
  addEventListener('error', function (e) { if (ready()) return; var t = e.target && e.target.tagName; if (!t || t === 'SCRIPT') lost(); else if (t === 'LINK') setTimeout(lost, 6000); }, true);   // a file that is missing, two versions that do not fit, or whatever else stops the game before it has begun
  addEventListener('pointerup', function () { if (asking) { count(0); again(); } }); addEventListener('keydown', function () { if (asking) { count(0); again(); } });
  setTimeout(function () { if (!busy && !ready()) ask('Still loading. Tap to begin again'); }, 40000);
  watch = setInterval(function () { if (ready()) { count(0); clearInterval(watch); } }, 1000);
})();
