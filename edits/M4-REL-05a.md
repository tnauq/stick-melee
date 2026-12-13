ITEM: M4-REL-05a
CHANGELOG:
- Add VERSION constant '0.1.0' and show 'v0.1.0' on the title via m-ver small tag
- TODO: section 246's M4-REL-05a: TODO line passes
- Deviation: none
<<<<<<< SEARCH
  <h1>STICK MELEE</h1>
=======
  <h1>STICK MELEE <small id="m-ver" style="font-size: 12px; letter-spacing: 0; text-shadow: none;"></small></h1>
>>>>>>> REPLACE
<<<<<<< SEARCH
const START_STOCKS = 4;
=======
const START_STOCKS = 4;
const VERSION = '0.1.0';   // M4-REL-05a: semantic version shown on the title (exact name; the reviewer bumps it per milestone)
>>>>>>> REPLACE
<<<<<<< SEARCH
  $('m-lvl').textContent = cpuLv().name;
=======
  $('m-lvl').textContent = cpuLv().name;
  $('m-ver').textContent = 'v' + VERSION;   // M4-REL-05a
>>>>>>> REPLACE
