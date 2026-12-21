ITEM: M2-MECH-01b
CHANGELOG:
- Add 'crawl' state after 'crouch' in STATES; update deriveState to return 'crawl' when crouching, crawl speed >0 and |vx|>0.1 after squat frames
- TODO: M2-MECH-01b: STATES has 'crawl' after 'crouch'; Zip with crawl reads 'crawl' on updates 15-29, crouch at 9 and 49; Stick never reads crawl
- Deviation: none
<<<<<<< SEARCH
const STATES = ['out', 'hitlag', 'action', 'ledge', 'tumble', 'hitstun', 'attack', 'charge', 'attackStart', 'jumpsquat', 'helpless', 'air', 'shield', 'squat', 'crouch', 'run', 'dash', 'walk', 'standup', 'idle'];
=======
const STATES = ['out', 'hitlag', 'action', 'ledge', 'tumble', 'hitstun', 'attack', 'charge', 'attackStart', 'jumpsquat', 'helpless', 'air', 'shield', 'squat', 'crouch', 'crawl', 'run', 'dash', 'walk', 'standup', 'idle'];
>>>>>>> REPLACE
<<<<<<< SEARCH
  if (p.crouching) return p.crouchT <= SQUAT_FRAMES ? 'squat' : 'crouch';   // M1-MOV-05a
=======
  if (p.crouching) return p.crouchT <= SQUAT_FRAMES ? 'squat' : (p.s.crawl > 0 && Math.abs(p.vx) > 0.1 ? 'crawl' : 'crouch');   // M2-MECH-01b
>>>>>>> REPLACE
