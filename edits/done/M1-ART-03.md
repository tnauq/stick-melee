ITEM: M1-ART-03
CHANGELOG:
- Light shield drawn paler (alpha scaled by 1 - 0.5 * shieldLight)
- TODO: M1-ART-03 lightest 0.375 hard 0.75
- Deviation: none
<<<<<<< SEARCH
    ctx.fillStyle = `rgba(${r}, ${gC}, 255, 0.22)`;
=======
    const la = 1 - 0.5 * shieldLight(p);   // M1-ART-03: a light shield is paler
    ctx.fillStyle = `rgba(${r}, ${gC}, 255, ${0.22 * la})`;
>>>>>>> REPLACE
<<<<<<< SEARCH
    ctx.strokeStyle = p.shieldStun > 0 ? 'rgba(255, 120, 120, 0.9)' : `rgba(${r}, ${gC}, 255, 0.75)`;
=======
    ctx.strokeStyle = p.shieldStun > 0 ? 'rgba(255, 120, 120, 0.9)' : `rgba(${r}, ${gC}, 255, ${0.75 * la})`;
>>>>>>> REPLACE
