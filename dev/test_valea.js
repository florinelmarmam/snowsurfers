/* Valea Capcanelor: padure cu tunel de conifere, vai cu prapastii, podet rupt, pestera, animale pe zone. Capturi + verificari. */
const { chromium, devices } = require('playwright');
const path = require('path');
const T = 2;
(async () => {
  const b = await chromium.launch(); const errs=[]; const ctx = await b.newContext({ ...devices['Pixel 7'] }); const p = await ctx.newPage();
  p.on('pageerror', e => { if (errs.length<5) errs.push(String(e)); });
  await p.goto('file://' + path.resolve(__dirname, '../index.html')); await p.waitForTimeout(500);
  await p.click('#gtRace'); await p.evaluate((T)=>__game.setTrack(T,1), T); await p.click('#btnStart'); await p.waitForTimeout(300);
  await p.evaluate(async ()=>{ __game.push(); await new Promise(r=>setTimeout(r,1300)); __game.setWx('senin'); });
  const shot = async (z, name) => {
    await p.evaluate(async (z)=>{ const pl=__game.player; clearInterval(window.__h); __game.racers.forEach(r=>{ if(r!==pl) r.z=-900; });
      window.__h=setInterval(()=>{ pl.z=z; pl.v=0; pl.vx=0; pl.x=__game.cx(z); pl.y=0; pl.stun=0; pl.walk=false; },4); await new Promise(r=>setTimeout(r,1500)); }, z);
    await p.screenshot({path: path.resolve(__dirname, 'valea_'+name+'.png')});
  };
  for (const [z, n] of [[40,'1_plecare'],[250,'2_drum_ingust'],[540,'3_tunel'],[872,'4_podet'],[1462,'5_arcada'],[1600,'6_chei_inghetate'],[1722,'7_prapastie'],[1900,'8_brazi'],[2020,'9_lac'],[2590,'10_pestera'],[2694,'11_podet_rupt']]) await shot(z, n);
  console.log('animale pe zone:', await p.evaluate(()=>{ const c=__game.critters, f={}, v={}; c.forEach(o=>{ const m=__game.inVale(o.z)?v:f; m[o.kind]=(m[o.kind]||0)+1; }); return 'padure ' + JSON.stringify(f) + ' | vai ' + JSON.stringify(v); }));
  for (const [nm, z, jump] of [['prapastie, fara salt', 1750, 0], ['prapastie, cu salt', 1750, 1], ['podet rupt, fara salt', 2720, 0], ['podet rupt, cu salt', 2720, 1]]){
    console.log(nm + ':', await p.evaluate(async ([z, jump])=>{ clearInterval(window.__h); const pl=__game.player; pl.z=z-14; pl.x=__game.cx(z-14); pl.vx=0; pl.dmg=0; pl.v=18; pl.y=0; pl.vy=0; pl.stun=0; pl.walk=false; pl.wetId=-1; pl.pit=null; pl.pitN=0; pl.crash=null; let j=false; const t0=Date.now(); let tOut=0;
      const h=setInterval(()=>{ if (pl.z < z-6) { pl.x=__game.cx(pl.z); pl.vx=0; pl.v=18; } if (jump && !j && pl.z > z-2.2){ j=true; __game.jump(); } if (!tOut && pl.z > z+9 && !pl.pit) tOut=Date.now()-t0; },4);
      await new Promise(r=>setTimeout(r,4200)); clearInterval(h);
      return 'a trecut dupa ' + (tOut/1000).toFixed(1) + ' s, sanie stricata ' + Math.round(pl.dmg*100) + '%, caderi ' + (pl.pitN||0) + ', mesaj „' + document.getElementById('toast').textContent + '”'; }, [z, jump]));
    await p.waitForTimeout(1300);
  }
  await b.close();
  const b2 = await chromium.launch(); const p2 = await (await b2.newContext({ ...devices['Pixel 7'] })).newPage(); p2.on('pageerror', e => { if (errs.length<5) errs.push(String(e)); });
  await p2.goto('file://' + path.resolve(__dirname, '../index.html')); await p2.waitForTimeout(500);
  await p2.click('#gtRace'); await p2.evaluate((T)=>__game.setTrack(T,1), T); await p2.click('#btnStart'); await p2.waitForTimeout(300);
  console.log('adversari, o tura:', await p2.evaluate(async ()=>{ __game.push(); const t0=Date.now(); const ai=__game.racers.filter(r=>r!==__game.player);
    while (Date.now()-t0 < 200000 && ai.some(r=>!r.finished)) await new Promise(r=>setTimeout(r,500));
    return ai.map(r=>r.def.kind + (r.finished ? ' a terminat in ' + r.time.toFixed(0) + ' s' : ' la ' + Math.round(r.z) + ' m') + ', caderi ' + (r.pitN||0) + ', uzi ' + (r.wetN||0) + ', sanie ' + Math.round(r.dmg*100) + '%').join(' | '); }));
  console.log('ERR',errs); await b2.close();
})();
