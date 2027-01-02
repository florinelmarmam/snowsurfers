const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs=[]; const ctx = await b.newContext({ ...devices['Pixel 7'] }); const p = await ctx.newPage();
  p.on('pageerror', e => { if (errs.length<3) errs.push(String(e)); });
  await p.goto('file://' + require('path').resolve(__dirname, '../index.html')); await p.waitForTimeout(300);
  const g=(f,a)=>p.evaluate(f,a);
  await g(async()=>{ __game.setTrack(0,1); __game.toLaunch(); __game.push(); __game.obs.length=0; const pl=__game.player; await new Promise(r=>setTimeout(r,150));
    const c=__game.crit.find(c=>c.kind==='cat'); __game.racers.forEach(r=>{ if(r!==pl) r.z=-80; }); window.__c=c;
    window.__hold=setInterval(()=>{ pl.z=c.z-60; pl.v=0; pl.x=__game.cx(pl.z); },10); await new Promise(r=>setTimeout(r,500)); });
  await p.screenshot({path: require('path').resolve(__dirname, 'cat_tree.png'), clip:{x:0,y:200,width:412,height:260}});
  await g(async()=>{ clearInterval(window.__hold); const pl=__game.player, c=window.__c; window.__hold=setInterval(()=>{ pl.z=c.z-30; pl.v=0; },10); await new Promise(r=>setTimeout(r,330)); });
  await p.screenshot({path: require('path').resolve(__dirname, 'cat_leap.png'), clip:{x:0,y:200,width:412,height:330}});
  await g(()=>clearInterval(window.__hold));
  // cursa libera 45 s cu adversari, pe harta cu cele mai multe animale
  await g(()=>{ __game.setTrack(2,1); __game.toLaunch(); __game.push(); });
  await p.keyboard.down('ArrowUp'); await p.waitForTimeout(45000);
  console.log(JSON.stringify(await g(()=>({racers:__game.racers.map(r=>[r.def.kind,+r.z.toFixed(0),+r.v.toFixed(0)]), animale:__game.crit.filter(c=>c.st!=='wait').map(c=>c.kind+':'+c.st+(Object.keys(c.hit).length?'*':'')).join(' ')}))));
  console.log('ERR',errs); await b.close();
})();
