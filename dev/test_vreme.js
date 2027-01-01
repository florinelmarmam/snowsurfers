/* vremea: capturi cu fiecare stare, apoi o cursa libera de 40 s prin ninsoare deasa si una prin ceata */
const { chromium, devices } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(); const errs=[]; const ctx = await b.newContext({ ...devices['Pixel 7'] }); const p = await ctx.newPage();
  p.on('pageerror', e => { if (errs.length<5) errs.push(String(e)); });
  await p.goto('file://' + path.resolve(__dirname, '../index.html')); await p.waitForTimeout(300);
  const start = () => p.evaluate(async ()=>{ __game.setTrack(0,1); __game.toLaunch(); __game.push(); await new Promise(r=>setTimeout(r,150)); });
  for (let i=0;i<4;i++){ await start(); console.log('vreme aleasa:', await p.evaluate(()=>JSON.stringify(__game.wx))); }
  for (const k of ['senin','nori','fulgi','ninsoare','ceata','amurg']){
    await start();
    await p.evaluate(async (k)=>{ __game.setWx(k); const pl=__game.player; clearInterval(window.__h); window.__h=setInterval(()=>{ pl.z=250; pl.v=0; pl.vx=0; pl.x=__game.cx(250); },5); await new Promise(r=>setTimeout(r,2600)); }, k);
    await p.screenshot({path: path.resolve(__dirname, 'vreme_'+k+'.png')});
    await p.evaluate(()=>clearInterval(window.__h));
  }
  for (const k of ['senin','ninsoare','ceata']){
    await start();
    console.log(k+':', await p.evaluate(async (k)=>{ __game.setWx(k); await new Promise(r=>setTimeout(r,40000));
      return __game.racers.map(q=>(q===__game.player?'eu':'ai')+' z='+Math.round(q.z)+' avarie='+q.dmg.toFixed(2)).join(' | '); }, k));
  }
  console.log('ERR',errs); await b.close();
})();
