/* Pe crestele muntilor: capturi, caderea de pe creasta, nametii, trambulinele, o tura cu adversari */
const { chromium, devices } = require('playwright');
const path = require('path');
const T = 3;
(async () => {
  const b = await chromium.launch(); const errs=[]; const ctx = await b.newContext({ ...devices['Pixel 7'] }); const p = await ctx.newPage();
  p.on('pageerror', e => { if (errs.length<4) errs.push(String(e)); });
  await p.goto('file://' + path.resolve(__dirname, '../index.html')); await p.waitForTimeout(300);
  await p.click('#gtRace');
  const start = async () => p.evaluate(async (T) => { __game.setTrack(T,1); __game.toLaunch(); __game.push(); __game.crit.length=0; await new Promise(r=>setTimeout(r,1300)); __game.setWx('senin'); __game.racers.forEach(r=>{ if(r!==__game.player) r.z=-900; }); return __game.track.map + ' ' + __game.track.L; }, T);
  console.log('traseu', await start(), await p.evaluate(()=>document.getElementById('mapName') ? document.getElementById('mapName').textContent : ''));
  const shot = async (z, n) => { await p.evaluate(async (z)=>{ clearInterval(window.__h); const pl=__game.player; const hold=()=>{ pl.z=z; pl.v=0; pl.vx=0; pl.x=__game.cx(z); pl.y=0; pl.pit=null; pl.crash=null; pl.stun=0; pl.boost=0; }; hold(); window.__h=setInterval(hold,5); await new Promise(r=>setTimeout(r,900)); }, z); await p.screenshot({path: path.resolve(__dirname, 'creste_' + n + '.png')}); };
  for (const [z, n] of [[1450,'1_nameti'],[1585,'2_arcada'],[1700,'3_creasta'],[2240,'4_creasta2'],[2352,'4b_bifurcatie'],[2945,'5_trambulina'],[3105,'6_gheata'],[3300,'7_nameti2']]) await shot(z, n);
  await p.evaluate(()=>clearInterval(window.__h));
  /* caderea de pe creasta */
  const cad = await p.evaluate(async ()=>{ const pl=__game.player, z=1760; pl.z=z; pl.x=__game.cx(z); pl.v=20; pl.dmg=0; pl.pit=null; pl.pitN=0; let fell=false, zf=0, res=null; const t0=performance.now();
    while(performance.now()-t0 < 6000 && !res){ if(pl.pit && !fell){ fell=true; zf=pl.z; } if(!fell){ pl.vx=6; pl.v=20; } else if(!pl.pit) res={cazut:true, repusLa:+(pl.z-zf).toFixed(0), dx:+(pl.x-__game.cx(pl.z)).toFixed(1), stricat:Math.round(pl.dmg*100), mesaj:document.getElementById('toast').textContent}; await new Promise(r=>setTimeout(r,8)); }
    return res || {cazut:fell}; });
  console.log('cadere', JSON.stringify(cad));
  if (!cad.cazut) errs.push('iesit de pe creasta, nu a cazut'); if (cad.stricat < 25 || cad.stricat > 40) errs.push('caderea nu strica ~30% din sanie'); if (Math.abs(cad.dx) > 3) errs.push('nu a fost repus pe creasta');
  /* nametii opresc sania */
  const nam = await p.evaluate(async ()=>{ const pl=__game.player, z=1480; pl.z=z; pl.x=__game.cx(z); pl.pit=null; pl.fenceT=0; pl.stun=0; pl.crash=null; let mx=0;
    const h=setInterval(()=>{ pl.vx=7; pl.x+=0.05; pl.z=z; pl.v=0; pl.stun=0; mx=Math.max(mx, pl.x-__game.cx(z)); },4); await new Promise(r=>setTimeout(r,1500)); clearInterval(h);
    return {departe:+mx.toFixed(2), perete:+__game.fenceD(z,1).toFixed(2), mesaj:document.getElementById('toast').textContent}; });
  console.log('nameti', JSON.stringify(nam)); if (!(nam.perete > 0 && nam.departe <= nam.perete + 0.2)) errs.push('peretele de zapada nu opreste sania');
  /* trambulinele */
  const ramp = async (z, v) => p.evaluate(async ([z, v])=>{ const pl=__game.player; pl.z=z-30; pl.x=__game.cx(pl.z); pl.y=0; pl.vy=0; pl.pit=null; pl.pitN=0; pl.rmp=-1; pl.dmg=0; pl.crash=null; pl.stun=0; pl.walk=false; let top=0, t0=0, t1=0, z0=0, z1=0; const ts=performance.now();
    while(performance.now()-ts < 9000 && !t1){ if(pl.z < z-2){ pl.v=v; pl.x=__game.cx(pl.z); pl.vx=0; } if(pl.y>0.2 && !t0){ t0=performance.now(); z0=pl.z; } if(t0 && (pl.y<=0 || pl.pit)){ t1=performance.now(); z1=pl.z; } top=Math.max(top,pl.y); await new Promise(r=>setTimeout(r,6)); }
    return {v, varf:+top.toFixed(1), aer:+((t1-t0)/1000).toFixed(2), lungime:Math.round(z1-z0), cazut:pl.pitN}; }, [z, v]);
  const r1 = await ramp(2968, 30), r2 = await ramp(3130, 26);
  console.log('trambulina mare', JSON.stringify(r1)); console.log('trambulina de gheata', JSON.stringify(r2));
  if (r1.cazut || r1.aer < 1.5 || r1.lungime < 30) errs.push('trambulina mare: zbor scurt sau cadere'); if (r2.cazut || r2.aer < 1.5) errs.push('trambulina de gheata: zbor scurt sau cadere');
  await b.close();
  /* o tura cu adversari */
  const b2 = await chromium.launch(); const p2 = await (await b2.newContext({ ...devices['Pixel 7'] })).newPage(); p2.on('pageerror', e => { if (errs.length<5) errs.push(String(e)); });
  await p2.goto('file://' + path.resolve(__dirname, '../index.html')); await p2.waitForTimeout(500);
  await p2.click('#gtRace'); await p2.evaluate((T)=>__game.setTrack(T,1), T); await p2.click('#btnStart'); await p2.waitForTimeout(300);
  const tura = await p2.evaluate(async ()=>{ __game.push(); const t0=Date.now(); const ai=__game.racers.filter(r=>r!==__game.player);
    while(Date.now()-t0 < 230000 && !ai.every(r=>r.finished)) await new Promise(r=>setTimeout(r,500));
    return ai.map(r=>({n:r.def.kind, gata:r.finished, z:Math.round(r.z), timp:Math.round(r.time||0), caderi:r.pitN||0})); });
  console.log('adversari, o tura:', JSON.stringify(tura));
  if (!tura.every(r=>r.gata)) errs.push('nu toti adversarii au terminat tura'); if (tura.some(r=>r.caderi > 4)) errs.push('un adversar a cazut de prea multe ori');
  console.log('ERR', errs); await b2.close();
})();
