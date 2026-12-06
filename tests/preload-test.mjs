// Pure module preload test for harness (M2-ENG-01)
import { pureReady } from './modular-boot.js';

pureReady.then(({ sim, data }) => {
  console.log('Pure modules loaded successfully');
  console.log('sim exports:', Object.keys(sim).length);
  console.log('FIGHTERS keys:', Object.keys(data.FIGHTERS || {}).length);
  process.exit(0);
}).catch(err => {
  console.error('Pure load failed:', err);
  process.exit(1);
});
