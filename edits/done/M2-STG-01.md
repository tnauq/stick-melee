ITEM: M2-STG-01
CHANGELOG:
- Renamed battlefield and fd display names to Proving Grounds and Last Stand (ids unchanged)
- TODO: M2-STG-01: names are Proving Grounds / Last Stand; Stage button cycles them; saved settings.stage 'fd' still loads
- Deviation: none
<<<<<<< SEARCH
const STAGES = { battlefield: { name: 'Battlefield', blast: [-224, 224, 200, -108.8] }, fd: { name: 'Final Dest.', blast: [-246, 246, 188, -140] } };
=======
const STAGES = { battlefield: { name: 'Proving Grounds', blast: [-224, 224, 200, -108.8] }, fd: { name: 'Last Stand', blast: [-246, 246, 188, -140] } };   // M2-STG-01: original names (owner decision 4); ids unchanged so a saved settings.stage loads
>>>>>>> REPLACE
