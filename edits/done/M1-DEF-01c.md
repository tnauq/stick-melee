ITEM: M1-DEF-01c
CHANGELOG:
- BIND_ACTIONS includes lightShield so the Controls screen can rebind it
- controls HTML adds the c-lightShield button
- TODO: M1-DEF-01c: with the 1P binding lightShield = KeyO ...
- Deviation: none
<<<<<<< SEARCH
const BIND_ACTIONS = ['left', 'right', 'up', 'down', 'jump', 'attack', 'special', 'shield', 'grab', 'cUp', 'cLeft', 'cRight', 'cDown', 'mod'];
=======
const BIND_ACTIONS = ['left', 'right', 'up', 'down', 'jump', 'attack', 'special', 'shield', 'lightShield', 'grab', 'cUp', 'cLeft', 'cRight', 'cDown', 'mod'];
>>>>>>> REPLACE
<<<<<<< SEARCH
    <button id="c-special"></button><button id="c-shield"></button><button id="c-grab"></button>
=======
    <button id="c-special"></button><button id="c-shield"></button><button id="c-lightShield"></button><button id="c-grab"></button>
>>>>>>> REPLACE
