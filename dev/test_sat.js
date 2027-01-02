/* Derdelusul satului: case, garduri, parau cu podet si parau de sarit. Capturi + verificari de joc. */
const { chromium, devices } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(); const errs=[]; const ctx = await b.newContext({ ...devices['Pixel 7'] }); const p = await ctx.newPage();
  p.on('pageerror', e => { if (errs.length<5) errs.push(String(e)); });
  await p.goto('file://' + path.resolve(__dirname, '../index.html')); await p.waitForTimeout(500);
  await p.click('#gtRace'); await p.click('#btnStart'); await p.waitForTimeout(300);
  await p.evaluate(async ()=>{ __game.push(); await new Promise(r=>setTimeout(r,1300)); __game.setWx('senin'); });
  const shot = async (z, name, dx) => {
    await p.evaluate(async ([z, dx])=>{ const pl=__game.player; clearInterval(window.__h); __game.racers.forEach(r=>{ if(r!==pl) r.z=-900; });
      window.__h=setInterval(()=>{ pl.z=z; pl.v=0; pl.vx=0; pl.x=__game.cx(z)+(dx||0); pl.y=0; pl.stun=0; },4); await new Promise(r=>setTimeout(r,1500)); }, [z, dx]);
    await p.screenshot({path: path.resolve(__dirname, 'sat_'+name+'.png')});
  };
  await shot(40, '1_strada'); await shot(400, '2_margine'); await shot(535, '2_podet'); await shot(690, '3_carare_padure'); await shot(1080, '3_ulita'); await shot(1250, '4_margine'); await shot(1596, '5_podet_padure'); await shot(2455, '6_parau_sarit'); await shot(2640, '7_ulita2'); await shot(2850, '8_sosire');
  /* gard: sania impinsa in gard e oprita si se strica putin */
  console.log('gard:', await p.evaluate(async ()=>{ clearInterval(window.__h); const pl=__game.player; pl.z=1100; pl.x=__game.cx(1100); pl.dmg=0; pl.v=15; let mx=0;
    const h=setInterval(()=>{ pl.vx=7; pl.x+=0.06; pl.v=Math.max(pl.v,12); mx=Math.max(mx, pl.x-__game.cx(pl.z)); },4); await new Promise(r=>setTimeout(r,1500)); clearInterval(h);
    return 'cel mai departe de mijloc ' + mx.toFixed(2) + ' m (gardul e la ' + __game.fenceD(pl.z, 1).toFixed(2) + ' m), sanie stricata ' + Math.round(pl.dmg*100) + '%, mesaj „' + document.getElementById('toast').textContent + '”'; }));
  /* apa si podet */
  for (const [nm, z, dx, jump] of [['podet, pe mijloc', 560, 0, 0], ['podet, pe langa', 560, 5.5, 0], ['parau de sarit, fara salt', 2480, 0, 0], ['parau de sarit, cu salt', 2480, 0, 1]]){
    console.log(nm + ':', await p.evaluate(async ([z, dx, jump])=>{ const pl=__game.player, sm=__game.streams.find(s=>Math.abs(s.z-z)<1); pl.z=z-14; pl.x=sm.x+dx; pl.vx=0; pl.dmg=0; pl.v=18; pl.y=0; pl.vy=0; pl.stun=0; pl.wetId=-1; pl.railId=-1; let vmin=99, j=false;
      const h=setInterval(()=>{ if (pl.z < z-6) { pl.x=sm.x+dx; pl.vx=0; pl.v=18; } if (jump && !j && pl.z > z-2.5){ j=true; __game.jump(); } if (pl.z > z-1 && pl.z < z+8) vmin=Math.min(vmin, pl.v); },4);
      await new Promise(r=>setTimeout(r,1800)); clearInterval(h);
      return 'viteza minima la trecere ' + vmin.toFixed(1) + ' m/s, sanie stricata ' + Math.round(pl.dmg*100) + '%, mesaj „' + document.getElementById('toast').textContent + '”'; }, [z, dx, jump]));
    await p.waitForTimeout(1200);
  }
  await b.close();
  /* o tura intreaga cu adversari: cati intra in apa sau in balustrada */
  const b2 = await chromium.launch(); const p2 = await (await b2.newContext({ ...devices['Pixel 7'] })).newPage(); p2.on('pageerror', e => { if (errs.length<5) errs.push(String(e)); });
  await p2.goto('file://' + path.resolve(__dirname, '../index.html')); await p2.waitForTimeout(500);
  await p2.click('#gtRace'); await p2.click('#btnStart'); await p2.waitForTimeout(300);
  console.log('adversari, o tura:', await p2.evaluate(async ()=>{ __game.push(); const t0=Date.now(); const ai=__game.racers.filter(r=>r!==__game.player);
    while (Date.now()-t0 < 170000 && ai.some(r=>!r.finished)) await new Promise(r=>setTimeout(r,500));
    return ai.map(r=>r.def.kind + (r.finished ? ' a terminat' : ' la ' + Math.round(r.z) + ' m') + ', uzi: ' + (r.wetN||0) + ', balustrade: ' + (r.railN||0) + ', sanie ' + Math.round(r.dmg*100) + '%').join(' | '); }));
  console.log('ERR',errs); await b2.close();
})();
