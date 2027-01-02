/* lacul inghetat: mers pe gheata (mai incet decat pe pista), lovit de mal, revenire pe pista la capatul lacului */
const { chromium, devices } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(); const errs=[]; const ctx = await b.newContext({ ...devices['Pixel 7'] }); const p = await ctx.newPage();
  p.on('pageerror', e => { if (errs.length<3) errs.push(String(e)); });
  await p.goto('file://' + path.resolve(__dirname, '../index.html')); await p.waitForTimeout(300);
  await p.click('#gtRace');
  await p.evaluate(async () => { __game.setTrack(1,1); __game.toLaunch(); __game.push(); __game.crit.length=0; await new Promise(r=>setTimeout(r,1300)); __game.setWx('senin'); __game.racers.forEach(r=>{ if(r!==__game.player) r.z=-900; }); __game.obs.length=0; });
  const run = async (dx, z0, z1) => p.evaluate(async ([dx, z0, z1]) => { const pl=__game.player; pl.z=z0; pl.x=__game.cx(z0)+dx; pl.v=20; pl.vx=0; pl.y=0; pl.crash=null; pl.stun=0; pl.dmg=0; pl.boost=0;
    const h=setInterval(()=>{ pl.dmg=0; if (dx !== null && pl.z < z1 - 80) pl.x=__game.cx(pl.z)+dx; },3); let vm=0; const t0=performance.now();
    while(pl.z < z1 && performance.now()-t0 < 20000){ vm=Math.max(vm, pl.v); await new Promise(r=>setTimeout(r,20)); }
    clearInterval(h); return {vmax:+vm.toFixed(1), timp:+((performance.now()-t0)/1000).toFixed(1), dLaCapat:+(pl.x-__game.cx(pl.z)).toFixed(1), lovit:!!pl.crash, stricat:Math.round(pl.dmg*100)}; }, [dx, z0, z1]);
  await run(0, 1650, 1960);   /* prima trecere are inca avantul de la start: nu se pune */
  const pista = await run(0, 1650, 1960), gheata = await run(14, 1650, 1960);
  console.log('pe pista', JSON.stringify(pista)); console.log('pe gheata', JSON.stringify(gheata));
  if (!(gheata.timp > pista.timp*1.06 && gheata.timp < pista.timp*1.25)) errs.push('pe gheata drumul nu dureaza cu 6-25% mai mult decat pe pista');      /* se compara timpul: varful de viteza de pe pista vine de la o coborare scurta */
  if (Math.abs(gheata.dLaCapat) > 7.5) errs.push('la capatul lacului sania nu a fost adusa inapoi pe pista');
  if (gheata.lovit) errs.push('rasturnare la intoarcerea pe pista');
  const mal = await p.evaluate(async () => { const pl=__game.player, z=1760; pl.z=z; pl.x=__game.cx(z)+10; pl.fenceT=0; pl.stun=0; pl.crash=null; let mx=0;
    const h=setInterval(()=>{ pl.vx=7; pl.x+=0.06; pl.z=z; pl.v=0; pl.stun=0; mx=Math.max(mx, pl.x-__game.cx(z)); },4); await new Promise(r=>setTimeout(r,2500)); clearInterval(h);
    return {departe:+mx.toFixed(1), mal:+__game.shoreD(z,1).toFixed(1), mesaj:document.getElementById('toast').textContent}; });
  console.log('malul', JSON.stringify(mal));
  if (mal.departe > mal.mal + 0.3 || mal.departe < mal.mal - 1.5) errs.push('malul nu opreste sania unde trebuie');
  console.log('ERR', errs); await b.close();
})();
