const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']}); const errs=[]; const ctx = await b.newContext({ ...devices['Pixel 7'] }); const p = await ctx.newPage();
  p.on('pageerror', e => { if (errs.length<3) errs.push(String(e)); }); p.on('console', m => { if (m.type()==='error') errs.push(m.text()); });
  await p.goto('file://' + require('path').resolve(__dirname, '../index.html')); await p.waitForTimeout(300);
  await p.locator('#gtRace').tap();   /* prima atingere: de la v1.15 personajele sunt pe al doilea ecran */ await p.waitForTimeout(600);
  console.log('decodat dupa prima atingere:', await p.evaluate(()=> __game.razz ? __game.razz.toFixed(2)+' s' : 'nu'));
  // depasire: un adversar trece de jucator
  const r = await p.evaluate(async ()=>{ __game.toLaunch(); __game.push(); __game.obs.length=0; __game.crit.length=0; await new Promise(r=>setTimeout(r,300));
    const pl=__game.player, o=__game.racers.find(r=>r!==pl); __game.racers.forEach(r=>{ if(r!==pl&&r!==o) r.z=-90; });
    pl.z=300; pl.v=10; o.z=297; o.x=pl.x+2; o.v=30; o.emoCd=0; const log=[]; const t0=performance.now();
    while(performance.now()-t0<3200){ await new Promise(r=>setTimeout(r,100)); log.push(((performance.now()-t0)/1000).toFixed(1)+':'+(o.face||'-')+(o.pend?'>'+o.pend:'')); }
    return o.def.kind+' '+log.join(' '); });
  console.log(r);
  console.log('ERR',errs); await b.close();
})();
