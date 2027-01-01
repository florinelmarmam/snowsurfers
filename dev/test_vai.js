/* etapa 4 pe toate traseele: ce contine fiecare vale, o cursa libera de 60 s pe fiecare traseu, si capturi la intrarea in fiecare vale */
const { chromium, devices } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(); const errs=[]; const ctx = await b.newContext({ ...devices['Pixel 7'] }); const p = await ctx.newPage();
  p.on('pageerror', e => { if (errs.length<5) errs.push(String(e)); });
  await p.goto('file://' + path.resolve(__dirname, '../index.html')); await p.waitForTimeout(300);
  for (let m=0;m<4;m++){
    await p.evaluate(async (m)=>{ __game.setTrack(m,1); __game.toLaunch(); __game.push(); await new Promise(r=>setTimeout(r,150)); }, m);
    console.log('traseu', m, await p.evaluate(()=>{ const o=__game.obs, k=q=>o.filter(x=>x.kind===q);
      return JSON.stringify({obstacole:o.length, avalanse:k('aval').map(x=>[x.z, x.ph===0?'cade':'cazuta']), tufisuri:k('bush').map(x=>Math.round(x.z)), mistreti:__game.crit.filter(c=>c.kind==='boar').map(c=>[Math.round(c.z), c.st])}); }));
    const r = await p.evaluate(async (T)=>{ const t0=performance.now(); let stuck=0;
      while(performance.now()-t0<T){ await new Promise(r=>setTimeout(r,250)); __game.racers.forEach(q=>{ if(q!==__game.player && !q.fin && q.v<0.5 && !q.crash && q.stun<=0) stuck++; }); }
      return __game.racers.map(q=>(q===__game.player?'eu':'ai')+' z='+Math.round(q.z)+' avarie='+q.dmg.toFixed(2)+(q.fin?' sosit':'')).join(' | ')+' | blocaje='+stuck; }, process.env.SCURT ? 300 : 60000);
    console.log('  dupa 60 s:', r);
  }
  for (let m=0;m<4;m++){
    const zs = await p.evaluate(async (m)=>{ __game.setTrack(m,1); __game.toLaunch(); __game.push(); await new Promise(r=>setTimeout(r,150)); __game.racers.forEach(r=>{ if(r!==__game.player) r.z=-80; }); return __game.gorges(); }, m);
    for (let i=0;i<zs.length;i++){
      await p.evaluate(async (z)=>{ const pl=__game.player; clearInterval(window.__h); window.__h=setInterval(()=>{ pl.z=z; pl.v=0; pl.vx=0; pl.x=__game.cx(z); },5); await new Promise(r=>setTimeout(r,2600)); }, zs[i][0]-45);
      await p.screenshot({path: path.resolve(__dirname, 'vale_'+m+'_'+(i+1)+'.png')});
    }
    await p.evaluate(()=>clearInterval(window.__h));
  }
  console.log('ERR',errs); await b.close();
})();
