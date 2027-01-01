/* masoara, in browserul fara ecran, cat dureaza un cadru in chei cu si fara textura de stanca. E o comparatie, NU viteza de pe telefon. */
const { chromium, devices } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ ...devices['Pixel 7'] }); const p = await ctx.newPage(); const errs=[];
  p.on('pageerror', e => { if (errs.length<5) errs.push(String(e)); });
  await p.goto('file://' + path.resolve(__dirname, '../index.html')); await p.waitForTimeout(300);
  await p.evaluate(async ()=>{ __game.setTrack(0,1); __game.toLaunch(); __game.push(); await new Promise(r=>setTimeout(r,300)); __game.setWx('senin');
    const a = __game.obs.filter(x=>x.kind==='aval')[0], pl = __game.player, zz = a.z - 16; window.__h=setInterval(()=>{ pl.z=zz; pl.v=0; pl.vx=0; pl.x=__game.cx(zz); },5); await new Promise(r=>setTimeout(r,1500)); });
  const measure = () => p.evaluate(() => new Promise(res => { let n=0, t0=performance.now(), worst=0, last=t0; function f(){ const t=performance.now(); worst=Math.max(worst,t-last); last=t; n++; if (t-t0<4000) requestAnimationFrame(f); else res({cadre_pe_s:+(n/4).toFixed(1), cel_mai_lung_ms:+worst.toFixed(1)}); } requestAnimationFrame(f); }));
  console.log('cu textura ', JSON.stringify(await measure()));
  const ok = await p.evaluate(() => { try { __game.img.cliff = null; __game.noCliff(); return true; } catch(e){ return String(e); } });
  console.log('fara textura', JSON.stringify(await measure()), ok);
  const ok2 = await p.evaluate(() => { ['fir0','fir1','mount0','snowman','bush0','bush1','twig','aval','cabin','rock0','rock1','rock2','log0','log1','log2','skyday'].forEach(k => __game.img[k] = null); return true; });
  console.log('fara nicio imagine', JSON.stringify(await measure()));
  console.log('ERR',errs); await b.close();
})();
