/* capturi de aproape cu obstacolele: cele trei feluri de stanca, cele trei feluri de bustean, pietricele */
const { chromium, devices } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(); const errs=[]; const ctx = await b.newContext({ ...devices['Pixel 7'] }); const p = await ctx.newPage();
  p.on('pageerror', e => { if (errs.length<5) errs.push(String(e)); });
  await p.goto('file://' + path.resolve(__dirname, '../index.html')); await p.waitForTimeout(300);
  for (const kind of ['rock','log']){
    await p.evaluate(async (kind)=>{ __game.setTrack(0,1); __game.toLaunch(); __game.push(); await new Promise(r=>setTimeout(r,150)); __game.setWx('senin'); await new Promise(r=>setTimeout(r,300));
      __game.racers.forEach(r=>{ if(r!==__game.player) r.z=-80; }); __game.crit.length=0; const o=__game.obs; o.length=0;
      for (let i=0;i<3;i++) o.push({id:i, kind:kind, z:208+i*0.01, off:0, x:__game.cx(208)-3.1+i*3.1, r:1});
      o.push({id:9, kind:'pebble', z:203, off:0, x:__game.cx(203)+2.4, r:0.6});
      const pl=__game.player; clearInterval(window.__h); window.__h=setInterval(()=>{ pl.z=197; pl.v=0; pl.vx=0; pl.x=__game.cx(197); },5); await new Promise(r=>setTimeout(r,2600)); }, kind);
    await p.screenshot({path: path.resolve(__dirname, 'obstacol_'+kind+'.png')});
    await p.evaluate(()=>clearInterval(window.__h));
  }
  console.log('ERR',errs); await b.close();
})();
