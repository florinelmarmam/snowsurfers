/* tufisurile din vale: pozitii, captura, si efectul (jumatate din viteza, si in salt) */
const { chromium, devices } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(); const errs=[]; const ctx = await b.newContext({ ...devices['Pixel 7'] }); const p = await ctx.newPage();
  p.on('pageerror', e => { if (errs.length<3) errs.push(String(e)); });
  await p.goto('file://' + path.resolve(__dirname, '../index.html')); await p.waitForTimeout(300);
  const start = () => p.evaluate(async ()=>{ __game.setTrack(1,1);   /* Serpentina: de la etapa cu satul, traseul 1 nu mai are chei */ __game.toLaunch(); __game.push(); await new Promise(r=>setTimeout(r,150)); __game.racers.forEach(r=>{ if(r!==__game.player) r.z=-80; }); __game.crit.length=0; });
  await start();
  console.log('tufisuri:', await p.evaluate(()=>JSON.stringify(__game.obs.filter(o=>o.kind==='bush').map(o=>[o.z, +o.off.toFixed(1)]))));
  for (let i=0;i<3;i++){
    await p.evaluate(async (i)=>{ const pl=__game.player, o=__game.obs.filter(o=>o.kind==='bush')[i]; clearInterval(window.__h);
      window.__h=setInterval(()=>{ pl.z=o.z-7; pl.v=0; pl.vx=0; pl.x=o.x-1.8*(o.off>0?1:-1); },5); await new Promise(r=>setTimeout(r,2600)); }, i);
    await p.screenshot({path: path.resolve(__dirname, 'tufis_'+(i+1)+'.png')});
  }
  await p.evaluate(()=>clearInterval(window.__h));
  for (const jump of [false, true]){ await start();
    console.log(await p.evaluate(async (jump)=>{ const pl=__game.player, o=__game.obs.filter(o=>o.kind==='bush')[0]; const keep=__game.obs.filter(q=>q===o); __game.obs.length=0; keep.forEach(q=>__game.obs.push(q));
      pl.z=o.z-12; pl.v=24; let v0=0, v1=0, d0=pl.dmg; const t0=performance.now();
      while(performance.now()-t0<1500){ pl.x=o.x; pl.vx=0; if(jump && o.z-pl.z<5 && pl.y===0) __game.jump(); if(pl.z<o.z-0.8) v0=pl.v; await new Promise(r=>setTimeout(r,4)); if(pl.z>o.z+0.8){ v1=pl.v; break; } }
      return (jump?'cu salt':'fara salt')+': viteza '+v0.toFixed(1)+' -> '+v1.toFixed(1)+' m/s, avarie '+(pl.dmg-d0).toFixed(2)+', rasturnat '+(!!pl.crash||pl.stun>0); }, jump)); }
  console.log('ERR',errs); await b.close();
})();
