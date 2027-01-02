/* omul de zapada lovit se spulbera: dispare (ramane o movila), sar bucati, sania se rastoarna o data; a doua trecere prin acelasi loc e libera;
   lista celor spulberati pleaca spre ceilalti jucatori (campul sm). NU verifica doua telefoane. */
const { chromium, devices } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(); const errs=[]; const p = await (await b.newContext({ ...devices['Pixel 7'] })).newPage();
  p.on('pageerror', e => { if (errs.length<5) errs.push(String(e)); });
  await p.goto('file://' + path.resolve(__dirname, '../index.html')); await p.waitForTimeout(400);
  await p.click('#gtRace'); await p.evaluate(()=>__game.setTrack(0,1)); await p.click('#btnStart'); await p.waitForTimeout(300);
  await p.evaluate(async ()=>{ __game.push(); await new Promise(r=>setTimeout(r,1300)); __game.setWx('senin'); const pl=__game.player; __game.racers.forEach(r=>{ if(r!==pl) r.z=-900; }); });
  const run = async (again) => await p.evaluate(async (again)=>{ const pl=__game.player, o=__game.obs.filter(x=>x.kind==='snowman')[0];
    pl.stun=0; pl.crash=null; pl.z=o.z-14; pl.x=o.x; pl.v=24; pl.vx=0; pl.y=0; let maxP=0, stun=0;
    for (let i=0;i<40;i++){ await new Promise(r=>setTimeout(r,25)); pl.x=o.x; maxP=Math.max(maxP,__game.particles.length); stun=Math.max(stun,pl.stun); if (pl.z>o.z+6) break; }
    return {dead:!!o.dead, particule:maxP, stun:+stun.toFixed(2), z:Math.round(pl.z-o.z), lista:__game.mySmash.join(',')}; }, again);
  const a = await run(0); await p.screenshot({path: path.resolve(__dirname, 'omzapada_1.png')}); console.log('lovit', JSON.stringify(a));
  await p.waitForTimeout(3000);
  const c = await run(1); console.log('a doua trecere', JSON.stringify(c));
  if (!a.dead || a.particule < 30 || a.stun < 0.3 || !a.lista) errs.push('omul de zapada nu s-a spulberat cum trebuie');
  if (c.stun > 0.05 || c.z < 5) errs.push('a doua trecere nu e libera');
  console.log('ERR',errs); await b.close();
})();
