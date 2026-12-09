ITEM: M1-TOUCH-01
CHANGELOG:
- Add box-sizing: border-box to .btn so the 3px border is inside the 74px width/height, fitting the grid columns and keeping touch buttons inside the safe-area insets.
- TODO: M1-TOUCH-01: with safe-area insets left 47 / right 47 / bottom 21 every touch button, the joystick, #czone and #pausebtn lie inside the safe area at all 6 sizes
- Deviation: none

<<<<<<< SEARCH
.btn { width: 74px; height: 74px; background: rgba(255,255,255,0.25); border: 3px solid #fff; border-radius: 50%; pointer-events: auto; display: flex; align-items: center; justify-content: center; color: #fff; font-weight: bold; font-size: 20px; user-select: none; touch-action: none; transition: transform 0.05s, opacity 0.05s; }
=======
.btn { box-sizing: border-box; width: 74px; height: 74px; background: rgba(255,255,255,0.25); border: 3px solid #fff; border-radius: 50%; pointer-events: auto; display: flex; align-items: center; justify-content: center; color: #fff; font-weight: bold; font-size: 20px; user-select: none; touch-action: none; transition: transform 0.05s, opacity 0.05s; }
>>>>>>> REPLACE
