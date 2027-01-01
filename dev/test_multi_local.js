/* multiplayer, fara retea: porneste o cursa in modul "mai multi jucatori" cu un singur jucator si verifica
   ca animalele, avalansele, tufisurile si vremea exista si ca o cursa de 30 s merge fara erori.
   NU verifica sincronizarea intre doua telefoane. */
const { chromium, devices } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(); const errs=[]; const ctx = await b.newContext({ ...devices['Pixel 7'] }); const p = await ctx.newPage();
  p.on('pageerror', e => { if (errs.length<5) errs.push(String(e)); });
  await p.goto('file://' + path.resolve(__dirname, '../index.html')); await p.waitForTimeout(300);
  await p.screenshot({path: path.resolve(__dirname, 'meniu_cer.png')});
  for (let run=0; run<2; run++){
    console.log(await p.evaluate(async ()=>{ __game.setTrack(0,1); __game.setMode('multi'); __game.beginMp(7); await new Promise(r=>setTimeout(r,3800)); __game.push();
      const kinds = {}; __game.crit.forEach(c=>{ kinds[c.kind]=(kinds[c.kind]||0)+1; });
      const o = __game.obs, n = k => o.filter(x=>x.kind===k).length; const wx = JSON.stringify(__game.wx);
      await new Promise(r=>setTimeout(r,30000)); const pl = __game.player;
      return JSON.stringify({animale:kinds, avalanse:n('aval'), tufisuri:n('bush'), vreme:wx, z:Math.round(pl.z), avarie:+pl.dmg.toFixed(2), concurenti:__game.racers.length}); }));
    await p.evaluate(()=>{ __game.setMode('single'); });
  }
  console.log('ERR',errs); await b.close();
})();
