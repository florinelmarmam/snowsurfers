const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs=[]; const ctx = await b.newContext({ ...devices['Pixel 7'] }); const p = await ctx.newPage();
  p.on('pageerror', e => { if (errs.length<3) errs.push(String(e)); });
  await p.goto('file://' + require('path').resolve(__dirname, '../index.html')); await p.waitForTimeout(300);
  const g=(f,a)=>p.evaluate(f,a);
  // soarece: viteza imediat dupa atingere, fara sa-l urmaresc in afara partiei
  console.log('soarece', await g(async()=>{ __game.setTrack(0,1); __game.toLaunch(); __game.push(); __game.obs.length=0; const pl=__game.player; await new Promise(r=>setTimeout(r,200));
    const c=__game.crit.find(c=>c.kind==='mouse'); c.dodge=false; c.st='go'; c.off=0; c.v=0; c.x=__game.cx(c.z); pl.z=c.z-10; pl.x=c.x; pl.v=28;
    await new Promise(r=>setTimeout(r,700)); return JSON.stringify({hit:!!c.hit[pl.id], v:+pl.v.toFixed(1), scare:c.scare>0}); }));
  // capturi: aduna animalele in fata camerei
  const shot = async (kinds, name, scared, mp) => { await g(async ([kinds,scared,mp])=>{ __game.setTrack(mp||0,1); __game.toLaunch(); __game.push(); __game.obs.length=0; const pl=__game.player; await new Promise(r=>setTimeout(r,150));
      __game.racers.forEach(r=>{ if(r!==pl) r.z=-80; }); pl.z=600; pl.x=__game.cx(600); pl.v=0;
      kinds.forEach((k,i)=>{ const c=__game.crit.find(c=>c.kind===k[0] && !c.used); c.used=1; c.z=600+k[1]; c.off=k[2]; c.st=k[3]||'go'; c.v=0; c.dir=k[2]>0?-1:1; c.scare=scared?5:0; if(k[4]){ c.stood=true; } if(k[0]==='crow') c.y=2; if(k[0]==='cat'&&c.st==='go') c.y=0; if(k[0]==='cat'&&c.st==='wait'){ c.off=c.side*(7+2.8); c.dir=-c.side; } c.x=__game.cx(c.z)+c.off; });
      window.__hold=setInterval(()=>{ pl.z=600; pl.v=0; },10); await new Promise(r=>setTimeout(r,400)); }, [kinds,scared,mp]);
    await p.screenshot({path:name, clip:{x:0,y:230,width:412,height:330}}); await g(()=>clearInterval(window.__hold)); };
  await shot([['lamb',9,-2.5],['mouse',6,0.6],['rat',6.5,2.2],['squirrel',9,2.6],['cat',11,0.3]], 'anim1.png', false);
  await shot([['lamb',9,-2.5],['mouse',6,0.6],['rat',6.5,2.2],['squirrel',9,2.6],['cat',11,0.3]], 'anim2.png', true);
  await shot([['bear',14,-3.2],['bear',14,3,'go',true],['crow',9,0.5],['cat',16,0,'wait']], 'anim3.png', false, 2);
  console.log('ERR',errs); await b.close();
})();
