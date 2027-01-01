/* capturi cu valea in forma de caldare (proba: traseul 1, z = 400..640) + o coborare libera prin ea */
const { chromium, devices } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(); const errs=[]; const ctx = await b.newContext({ ...devices['Pixel 7'] }); const p = await ctx.newPage();
  p.on('pageerror', e => { if (errs.length<3) errs.push(String(e)); });
  await p.goto('file://' + path.resolve(__dirname, '../index.html')); await p.waitForTimeout(300);
  const shot = async (name, z, dx, others) => {
    await p.evaluate(async ([z, dx, others]) => { __game.setTrack(0,1); __game.toLaunch(); __game.push(); __game.crit.length=0; await new Promise(r=>setTimeout(r,150));
      const pl=__game.player, R=__game.racers; clearInterval(window.__h);
      window.__h=setInterval(()=>{ pl.z=z; pl.v=0; pl.vx=0; pl.x=__game.cx(z)+dx; let k=0; R.forEach(r=>{ if(r!==pl){ const o=others[k++]; r.z=z+o[0]; r.x=__game.cx(r.z)+o[1]; r.v=0; r.vx=0; r.stun=0; r.crash=null; } }); },5);
      await new Promise(r=>setTimeout(r,2600)); }, [z, dx, others]);
    await p.screenshot({path: path.resolve(__dirname, name)});
  };
  await shot('caldare_intrare.png', 330, 0, [[30,-3],[45,3],[60,0]]);
  await shot('caldare_fund.png', 470, 0, [[40,-15.5],[55,15],[34,3]]);
  await shot('caldare_stanga.png', 520, -9, [[25,-15],[45,14],[30,-4]]);
  await shot('caldare_perete.png', 500, 15.5, [[12,-14],[20,16],[30,0]]);
  await p.evaluate(()=>clearInterval(window.__h));
  // coborare libera: jucatorul tine dreapta in caldare, apoi da drumul
  const r = await p.evaluate(async ()=>{ __game.setTrack(0,1); __game.toLaunch(); __game.push(); __game.obs.length=0; __game.crit.length=0; const pl=__game.player; pl.z=380; pl.v=25; const log=[];
    const key=(t,k)=>window.dispatchEvent(new KeyboardEvent(t,{key:k}));
    key('keydown','ArrowRight'); for(let i=0;i<20;i++){ await new Promise(r=>setTimeout(r,100)); if(i%4===3) log.push('d='+(pl.x-__game.cx(pl.z)).toFixed(1)); }
    key('keyup','ArrowRight'); log.push('|'); for(let i=0;i<20;i++){ await new Promise(r=>setTimeout(r,100)); if(i%4===3) log.push('d='+(pl.x-__game.cx(pl.z)).toFixed(1)); }
    return log.join(' ')+' z='+pl.z.toFixed(0)+' v='+pl.v.toFixed(0); });
  console.log(r);
  console.log('ERR',errs); await b.close();
})();
