/* mistretul din caldare: capturi (adormit, treaz, in atac) si regulile de ciocnire; plus numarul de pericole de pe fundul caldarii */
const { chromium, devices } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(); const errs=[]; const ctx = await b.newContext({ ...devices['Pixel 7'] }); const p = await ctx.newPage();
  p.on('pageerror', e => { if (errs.length<3) errs.push(String(e)); });
  await p.goto('file://' + path.resolve(__dirname, '../index.html')); await p.waitForTimeout(300);
  const start = () => p.evaluate(async ()=>{ __game.setTrack(0,1); __game.toLaunch(); __game.push(); await new Promise(r=>setTimeout(r,150)); __game.racers.forEach(r=>{ if(r!==__game.player) r.z=-80; }); });
  await start();
  console.log(await p.evaluate(()=>{ const big=o=>o.kind!=='twig'&&o.kind!=='pebble'&&o.kind!=='aval', inB=o=>o.z>=400&&o.z<500;
    return JSON.stringify({obstacoleMari:__game.obs.filter(big).length, inCaldare:__game.obs.filter(o=>big(o)&&inB(o)).length, marunteInCaldare:__game.obs.filter(o=>!big(o)&&o.kind!=='aval'&&inB(o)).length,
      gheataInCaldare:__game.ices.filter(inB).length, mistreti:__game.crit.filter(c=>c.kind==='boar').map(c=>[c.z, c.st, +(c.x-__game.cx(c.z)).toFixed(1)])}); }));
  const hold = (which, back, dx, ms) => p.evaluate(async ([which, back, dx, ms])=>{ const pl=__game.player, c=__game.crit.filter(c=>c.kind==='boar').find(c=>c.st===which); clearInterval(window.__h);
    window.__h=setInterval(()=>{ pl.z=c.z-back; pl.v=0; pl.vx=0; pl.x=c.x+dx; },5); await new Promise(r=>setTimeout(r,ms)); }, [which, back, dx, ms]);
  await hold('sleep', 8, -2.6, 2600); await p.screenshot({path: path.resolve(__dirname, 'mistret_doarme.png')});
  await start(); await hold('go', 58, 0, 2600); await hold('go', 7, -0.8, 80); await p.screenshot({path: path.resolve(__dirname, 'mistret_treaz.png')});
  await hold('go', 9, -2.5, 350); await p.screenshot({path: path.resolve(__dirname, 'mistret_ataca.png')});
  await p.evaluate(()=>clearInterval(window.__h));
  // reguli: adormit - sarit trece, nesarit loveste; treaz - loveste si in salt
  const rule = async (which, jump) => { await start(); return p.evaluate(async ([which, jump])=>{ const pl=__game.player, c=__game.crit.filter(c=>c.kind==='boar').find(c=>c.st===which); __game.obs.length=0;
      pl.z=c.z-14; pl.v=24; let hit=false; const t0=performance.now();
      while(performance.now()-t0<1500){ pl.x=c.x; pl.vx=0; if(jump && c.z-pl.z<6 && pl.y===0) __game.jump(); if(pl.stun>0||pl.crash) hit=true; await new Promise(r=>setTimeout(r,8)); if(pl.z>c.z+3) break; }
      return (which==='sleep'?'adormit':'treaz')+(jump?' + salt':' fara salt')+': '+(hit?'LOVIT':'trece'); }, [which, jump]); };
  for (const [w,j] of [['sleep',true],['sleep',false],['go',true],['go',false]]) console.log(await rule(w,j));
  console.log('ERR',errs); await b.close();
})();
