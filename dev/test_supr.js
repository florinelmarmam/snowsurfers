/* Supravietuire (un jucator): verifica monedele si tufele, uzura la mers, costul reparatiei, vanatul si iesirea din cursa; face capturi. */
const { chromium, devices } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(); const errs=[]; const ctx = await b.newContext({ ...devices['Pixel 7'] }); const p = await ctx.newPage();
  p.on('pageerror', e => { if (errs.length<5) errs.push(String(e)); });
  await p.goto('file://' + path.resolve(__dirname, '../index.html')); await p.waitForTimeout(300);
  const t0 = Date.now(); await p.evaluate(()=>{ __game.setGtype('surv'); }); console.log('construire traseu 30 de ture:', Date.now()-t0, 'ms');
  await p.screenshot({path: path.resolve(__dirname, 'supr_meniu.png')});
  console.log('portrete desenate in meniu:', await p.evaluate(() => [...document.querySelectorAll('#picker canvas')].map(c => { const d = c.getContext('2d').getImageData(0,0,c.width,c.height).data; let n=0; for (let i=3;i<d.length;i+=4) if (d[i]>0) n++; return n > 500 ? 'da' : 'NU'; }).join(',')));
  console.log(await p.evaluate(async ()=>{ __game.toLaunch(); __game.push(); await new Promise(r=>setTimeout(r,300)); __game.setWx('senin');
    const pk = __game.picks, lap1 = pk.filter(c=>c.z<3200), n = f => lap1.filter(f).length, pl = __game.player;
    const out = {obstacole:__game.obs.length, pe_tura:{argint:n(c=>c.kind==='coin'&&!c.g), aur_jos:n(c=>c.kind==='coin'&&c.g&&!c.y), aur_aer:n(c=>c.kind==='coin'&&c.y>0), tufe:n(c=>c.kind==='berry')}, valoare_tura:lap1.reduce((a,c)=>a+(c.val||0),0)};
    // uzura la mers: 20 s de mers liber
    const z0 = pl.z, d0 = pl.dmg, f0 = pl.force, g0 = pl.gold; await new Promise(r=>setTimeout(r,20000));
    out.mers = {m:Math.round(pl.z-z0), avarie:+(pl.dmg-d0).toFixed(3), forta:+(pl.force-f0).toFixed(3), bani:+(pl.gold-g0).toFixed(1), adversari:__game.racers.filter(r=>r!==pl).map(r=>Math.round(r.z)+'m/'+r.gold.toFixed(0)+'b/'+r.dmg.toFixed(2))};
    return JSON.stringify(out); }));
  await p.screenshot({path: path.resolve(__dirname, 'supr_cursa.png')});
  // monede si tufa in fata, de aproape
  await p.evaluate(async ()=>{ const pl=__game.player, pk=__game.picks, z=pl.z+14; __game.crit.length=0; __game.obs.length=0;
    pk.length=0; for (let i=0;i<3;i++) pk.push({kind:'coin',g:0,val:1,z:z+i*4,x:__game.cx(z+i*4)-2.5,y:0}); pk.push({kind:'coin',g:1,val:2,z:z+2,x:__game.cx(z+2)+0.3,y:1.5}); pk.push({kind:'coin',g:1,val:2,z:z+3,x:__game.cx(z+3)+2.4,y:0}); pk.push({kind:'berry',z:z+9,x:__game.cx(z+9)+3.6,y:0,id:7}); pk.sort((a,b)=>a.z-b.z);
    const zz=pl.z; window.__h=setInterval(()=>{ pl.z=zz; pl.v=0; pl.vx=0; pl.x=__game.cx(zz); },5); await new Promise(r=>setTimeout(r,1500)); });
  await p.screenshot({path: path.resolve(__dirname, 'supr_monede.png')});
  console.log(await p.evaluate(async ()=>{ clearInterval(window.__h); const pl=__game.player, out={};
    // reparatie: 50% avarie, bani 20
    pl.dmg=0.5; pl.gold=20; pl.force=1; pl.v=20; const g=pl.gold, f=pl.force; __game.fix();
    await new Promise(r=>setTimeout(r,2500)); out.reparat = {avarie:+pl.dmg.toFixed(2), bani_cheltuiti:+(g-pl.gold).toFixed(1), forta_cheltuita:+(f-pl.force).toFixed(3)};
    // iesire: fara bani, sania se rupe
    pl.gold=0; pl.dmg=0.999; await new Promise(r=>setTimeout(r,9000));
    out.iesire = {iesit:!!pl.out, km:(pl.dist/1000).toFixed(2), final:!document.getElementById('finish').hidden, titlu:document.getElementById('finTitle').textContent, text:document.getElementById('finText').textContent};
    return JSON.stringify(out); }));
  await p.screenshot({path: path.resolve(__dirname, 'supr_final.png')});
  console.log('ERR',errs); await b.close();
})();
