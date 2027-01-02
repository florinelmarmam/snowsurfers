/* Serpentina: tuneluri de conifere, drumuri inguste, lac, turturi in chei, pestera de gheata. Capturi + o tura cu adversari. */
const { chromium, devices } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(); const errs=[]; const ctx = await b.newContext({ ...devices['Pixel 7'] }); const p = await ctx.newPage();
  p.on('pageerror', e => { if (errs.length<5) errs.push(String(e)); });
  await p.goto('file://' + path.resolve(__dirname, '../index.html')); await p.waitForTimeout(500);
  await p.click('#gtRace'); await p.evaluate(()=>__game.setTrack(1,1)); await p.click('#btnStart'); await p.waitForTimeout(300);
  await p.evaluate(async ()=>{ __game.push(); await new Promise(r=>setTimeout(r,1300)); __game.setWx('senin'); });
  const shot = async (z, name, dx) => {
    await p.evaluate(async ([z, dx])=>{ const pl=__game.player; clearInterval(window.__h); __game.racers.forEach(r=>{ if(r!==pl) r.z=-900; });
      window.__h=setInterval(()=>{ pl.z=z; pl.v=0; pl.vx=0; pl.x=__game.cx(z)+(dx||0); pl.y=0; pl.stun=0; },4); await new Promise(r=>setTimeout(r,1500)); }, [z, dx]);
    await p.screenshot({path: path.resolve(__dirname, 'serp_'+name+'.png')});
  };
  for (const [z, n] of [[40,'1_margine'],[565,'2_chei'],[770,'3_intrare_tunel'],[860,'4_tunel'],[1040,'5_brazi'],[1700,'6_lac'],[2040,'7_gura_pesterii'],[2120,'8_pestera'],[3400,'9_lac2']]) await shot(z, n);
  for (const [nm, z] of [['pestera', 2130], ['tunel de conifere', 880], ['malul lacului', 1750]])
    console.log(nm + ':', await p.evaluate(async (z)=>{ clearInterval(window.__h); const pl=__game.player; pl.z=z; pl.x=__game.cx(z); pl.dmg=0; pl.v=15; pl.fenceT=0; pl.walk=false; pl.stun=0; let mx=0;
      const h=setInterval(()=>{ pl.vx=7; pl.x+=0.06; pl.z=z; pl.v=0; pl.walk=false; pl.stun=0; mx=Math.max(mx, pl.x-__game.cx(pl.z)); },4); await new Promise(r=>setTimeout(r,1500)); clearInterval(h);
      return 'cel mai departe de mijloc ' + mx.toFixed(2) + ' m (marginea e la ' + (__game.fenceD(pl.z, 1) || __game.shoreD(pl.z, 1)).toFixed(2) + ' m), sanie stricata ' + Math.round(pl.dmg*100) + '%, mesaj „' + document.getElementById('toast').textContent + '”'; }, z));
  await b.close();
  const b2 = await chromium.launch(); const p2 = await (await b2.newContext({ ...devices['Pixel 7'] })).newPage(); p2.on('pageerror', e => { if (errs.length<5) errs.push(String(e)); });
  await p2.goto('file://' + path.resolve(__dirname, '../index.html')); await p2.waitForTimeout(500);
  await p2.click('#gtRace'); await p2.evaluate(()=>__game.setTrack(1,1)); await p2.click('#btnStart'); await p2.waitForTimeout(300);
  console.log('adversari, o tura:', await p2.evaluate(async ()=>{ __game.push(); const t0=Date.now(); const ai=__game.racers.filter(r=>r!==__game.player);
    while (Date.now()-t0 < 200000 && ai.some(r=>!r.finished)) await new Promise(r=>setTimeout(r,500));
    return ai.map(r=>r.def.kind + (r.finished ? ' a terminat in ' + r.time.toFixed(0) + ' s' : ' la ' + Math.round(r.z) + ' m') + ', sanie ' + Math.round(r.dmg*100) + '%').join(' | '); }));
  console.log('ERR',errs); await b2.close();
})();
