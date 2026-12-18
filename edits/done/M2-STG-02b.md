ITEM: M2-STG-02b
CHANGELOG:
- Added 4th soft platform Randall on Story Heights: dx 599.12, dy -40, w 70, motion {ax:0, ay:120, period:1080}
- Vertical sine motion +-120 on 1080-update cycle
- TODO: M2-STG-02b: Story Heights has moving cloud platform right of stage, sine vertical, right ledge still grabbable
- Deviation: none
<<<<<<< SEARCH
STAGES.storyheights = { name: 'Story Heights', blast: [-175.7, 173.6, 168, -91], main: { w: 589.12 }, spawns: [-118, 118, -59, 59], plats: [{ dx: -18.42, dy: 101.7, w: 165.7 }, { dx: 441.84, dy: 101.7, w: 165.7 }, { dx: 211.71, dy: 182.2, w: 165.7 }] };   // M2-STG-02a: Melee Yoshi's Story layout, flat (SmashWiki; heights x 4.338, widths x 5.26)
=======
STAGES.storyheights = { name: 'Story Heights', blast: [-175.7, 173.6, 168, -91], main: { w: 589.12 }, spawns: [-118, 118, -59, 59], plats: [{ dx: -18.42, dy: 101.7, w: 165.7 }, { dx: 441.84, dy: 101.7, w: 165.7 }, { dx: 211.71, dy: 182.2, w: 165.7 }, { dx: 599.12, dy: -40, w: 70, motion: { ax: 0, ay: 120, period: 1080 } }] };   // M2-STG-02a: Melee Yoshi's Story layout, flat (SmashWiki; heights x 4.338, widths x 5.26) M2-STG-02b: Randall cloud
>>>>>>> REPLACE
