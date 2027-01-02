/* saltul mai lung la viteza mare (acelasi varf) si avalansa sarita prin partea joasa */
const { chromium, devices } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(); const errs=[]; const ctx = await b.newContext({ ...devices['Pixel 7'] }); const p = await ctx.newPage();
  p.on('pageerror', e => { if (errs.length<3) errs.push(String(e)); });
  await p.goto('file://' + path.resolve(__dirname, '../index.html')); await p.waitForTimeout(300);
  await p.click('#gtRace');
  const start = async (m) => p.evaluate(async (m) => { __game.setTrack(m,1); __game.toLaunch(); __game.push(); __game.crit.length=0; await new Promise(r=>setTimeout(r,1300)); __game.setWx('senin'); __game.racers.forEach(r=>{ if(r!==__game.player) r.z=-900; }); }, m);
  await start(0);
  const air = async (v) => p.evaluate(async (v) => { const pl=__game.player; pl.z=700; pl.x=__game.cx(700); pl.y=0; pl.vy=0; pl.crash=null; pl.stun=0;
    const h=setInterval(()=>{ pl.v=v; pl.vx=0; pl.x=__game.cx(pl.z); pl.crash=null; },4); await new Promise(r=>setTimeout(r,300));
    const z0=pl.z, t0=performance.now(); let top=0; __game.jump(); await new Promise(r=>setTimeout(r,40));
    while(pl.y>0 && performance.now()-t0<3000){ top=Math.max(top,pl.y); await new Promise(r=>setTimeout(r,8)); }
    clearInterval(h); return {v, timp:+((performance.now()-t0)/1000).toFixed(2), varf:+top.toFixed(2), lungime:+(pl.z-z0).toFixed(1)}; }, v);
  const a1 = await air(22), a2 = await air(40);
  console.log('salt incet', JSON.stringify(a1)); console.log('salt repede', JSON.stringify(a2));
  if (!(a2.timp > a1.timp*1.2 && a2.timp < a1.timp*1.4)) errs.push('saltul la viteza mare nu e cu 20-40% mai lung in timp');
  if (Math.abs(a2.varf - a1.varf) > 0.15) errs.push('varful saltului s-a schimbat');
  /* avalansa: traseul cu chei (Serpentina) */
  await start(1);
  const av = async (u, doJump) => p.evaluate(async ([u, doJump]) => { const pl=__game.player, o=__game.obs.find(q=>q.kind==='aval'); if(!o) return 'fara avalansa';
    o.ph=2; o.t=9; o.live=true; pl.lastJ=-1; pl.lastD=-1; pl.crash=null; pl.stun=0; pl.y=0; pl.vy=0; pl.dmg=0;
    const x=o.x + o.side*(2*o.r*u - o.r), z0=o.z-30; pl.z=z0; let hit=false, jumped=false;
    const h=setInterval(()=>{ if(pl.crash || pl.stun > 0.3) hit=true; if(!hit){ pl.v=24; pl.vx=0; pl.x=x; } if(doJump && !jumped && o.z-pl.z < 24*0.36){ jumped=true; __game.jump(); } },3);
    await new Promise(r=>setTimeout(r,2300)); clearInterval(h);
    return {u, salt:doJump, lovit:hit||!!pl.crash, peste:pl.lastJ===o.id}; }, [u, doJump]);
  const r1 = await av(0.15, true), r2 = await av(0.15, false), r3 = await av(0.85, true);
  console.log('avalansa', JSON.stringify(r1), JSON.stringify(r2), JSON.stringify(r3));
  if (typeof r1 === 'string') errs.push(r1);
  else { if (r1.lovit || !r1.peste) errs.push('saltul prin partea joasa nu trece de avalansa');
    if (!r2.lovit) errs.push('fara salt, avalansa nu mai loveste');
    if (!r3.lovit) errs.push('saltul prin partea inalta trece de avalansa'); }
  console.log('ERR', errs); await b.close();
})();
