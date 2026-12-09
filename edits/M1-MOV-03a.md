ITEM: M1-MOV-03a
CHANGELOG:
- Changed walk speed to three discrete bands by stick tilt: slow (1/3) for tilt < 0.4, middle (2/3) for tilt < 0.75, fast (1) otherwise. Keyboard full tilt remains 1.0. Crawl unchanged.
- TODO: M1-MOV-03a: Stick / Brick / Zip at stick 0.3 = 0.333 walk and stick 0.5 = 0.667 walk within 0.02, keyboard = 1.0, no dash or run
- Deviation: none
<<<<<<< SEARCH
        let spd = p.s.walk * (0.3 + 0.7 * tilt);
=======
        let spd = p.s.walk * (tilt < 0.4 ? 1 / 3 : tilt < 0.75 ? 2 / 3 : 1);   // M1-MOV-03a: slow / middle / fast walk (cut-offs are an estimate)
>>>>>>> REPLACE
