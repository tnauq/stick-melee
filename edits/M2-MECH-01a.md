ITEM: M2-MECH-01a
CHANGELOG:
- down + a side crouches in place (Melee); only fighters with crawl > 0 crawl at that speed
- TODO: M2-MECH-01a: Stick / Brick crouch in place with S + D and with S + A, facing kept, p.crouching on the last 20 updates; Zip with crawl 1.2 moves 24 +-0.5 in 20 updates, crouching and low profile on all 20; the haymaker misses the crawling and crouching Zip and hits a standing one; Stick / Brick / Zip have no crawl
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
