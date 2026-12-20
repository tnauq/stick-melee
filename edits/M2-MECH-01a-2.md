ITEM: M2-MECH-01a
CHANGELOG:
- M2-MECH-01a: down + a side crouches in place (Melee) unless fighter has FIGHTERS crawl > 0; crawl speed from data
- TODO: section 347's M2-MECH-01a: TODO line passes (Stick/Brick crouch in place, Zip with crawl moves and stays low profile)
- Deviation: none
<<<<<<< SEARCH
    } else if (free && mx) {
=======
    } else if (free && mx && !(inp.down && !p.s.crawl)) {   // M2-MECH-01a: down + a side crouches in place (Melee); only a fighter with FIGHTERS crawl > 0 crawls
>>>>>>> REPLACE

<<<<<<< SEARCH
        if (inp.down) spd *= 0.35;   // M1-MOV-05 crouch crawl: small vx while holding down
=======
        if (inp.down) spd = p.s.crawl;   // M2-MECH-01a: crawl speed in units per update (FIGHTERS crawl)
>>>>>>> REPLACE
