/* capturi de aproape cu decorul calculat: om de zapada, tufisuri, crenguta, gramada de avalansa (una), apoi brazi si cabana pe margine */
const { chromium, devices } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(); const errs=[]; const ctx = await b.newContext({ ...devices['Pixel 7'] }); const p = await ctx.newPage();
  p.on('pageerror', e => { if (errs.length<5) errs.push(String(e)); });
  await p.goto('file://' + path.resolve(__dirname, '../index.html')); await p.waitForTimeout(300);
  for (const shot of ['mici','avalansa']){
    await p.evaluate(async (shot)=>{ __game.setTrack(0,1); __game.toLaunch(); __game.push(); await new Promise(r=>setTimeout(r,150)); __game.setWx('senin'); await new Promise(r=>setTimeout(r,300));
      __game.racers.forEach(r=>{ if(r!==__game.player) r.z=-80; }); __game.crit.length=0; const o=__game.obs; const Z = shot==='mici' ? 197 : 560;
      if (shot==='mici'){ o.length=0;
        o.push({id:0, kind:'snowman', z:209, off:0, x:__game.cx(209)-3.4, r:1}); o.push({id:0, kind:'bush', z:209, off:0, x:__game.cx(209)+0.2, r:1.15}); o.push({id:1, kind:'bush', z:209.01, off:0, x:__game.cx(209)+3.8, r:1.15});
        o.push({id:2, kind:'twig', z:204, off:0, x:__game.cx(204)-1.6, r:0.6}); o.push({id:3, kind:'twig', z:204, off:0, x:__game.cx(204)+2.2, r:0.6}); }
      else { const a = o.filter(x=>x.kind==='aval')[0]; window.__az = a.z; a.ph = 2; a.live = true; }
      const pl=__game.player, zz = shot==='mici' ? 197 : window.__az - 16; clearInterval(window.__h); window.__h=setInterval(()=>{ pl.z=zz; pl.v=0; pl.vx=0; pl.x=__game.cx(zz); },5); await new Promise(r=>setTimeout(r,2600)); }, shot);
    await p.screenshot({path: path.resolve(__dirname, 'decor_'+shot+'.png')});
    await p.evaluate(()=>clearInterval(window.__h));
  }
  console.log('ERR',errs); await b.close();
})();
