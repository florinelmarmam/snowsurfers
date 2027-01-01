/* Supravietuire: ce mananca fiecare personaj cand intra cu sania intr-un animal, si ce mesaj ramane pe ecran */
const { chromium, devices } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(); const errs=[]; const ctx = await b.newContext({ ...devices['Pixel 7'] }); const p = await ctx.newPage();
  p.on('pageerror', e => { if (errs.length<5) errs.push(String(e)); });
  await p.goto('file://' + path.resolve(__dirname, '../index.html')); await p.waitForTimeout(400);
  for (const ch of [2, 0, 1]){           /* lup, vulpe, iepure */
    await p.evaluate(()=>{ if (__game.toMenu) __game.toMenu(); });
    await p.click('#btnHome').catch(()=>{}); await p.click('#gtSurv'); await p.waitForTimeout(150);
    await p.locator('#picker .pick').nth(ch).click(); await p.click('#btnStart'); await p.waitForTimeout(200);
    const out = await p.evaluate(async ()=>{ __game.push(); await new Promise(r=>setTimeout(r,1200)); const pl=__game.player, res=[pl.def.kind];
      __game.obs.length=0; __game.picks.length=0; __game.racers.forEach(r=>{ if(r!==pl) r.z=-900; });
      for (const kind of ['rat','cat','lamb','boar']){
        const c = __game.crit.find(x=>x.kind===kind && x.z > pl.z + 40 && !x.eaten); if (!c){ res.push(kind+': lipsa'); continue; }
        pl.force = 0.3; pl.dmg = 0; pl.stun = 0; pl.crash = 0; pl.y = 0; pl.vy = 0; pl.v = 20; c.st = kind==='boar' ? 'sleep' : 'go'; c.y = 0; c.hit = {};
        const h = setInterval(()=>{ if (!c.eaten && !c.hit[pl.id]){ c.off = 0; c.y = 0; pl.x = __game.cx(pl.z); pl.y = 0; pl.z = Math.min(pl.z, c.z - 1); if (pl.z < c.z - 3) pl.z = c.z - 3; pl.v = 20; } }, 4);
        await new Promise(r=>setTimeout(r,900)); clearInterval(h);
        res.push(kind + ': forta ' + Math.round(pl.force*100) + '%, sanie stricata ' + Math.round(pl.dmg*100) + '%, mesaj „' + document.getElementById('toast').textContent + '”' + (c.eaten ? ' (mancat)' : ''));
        await new Promise(r=>setTimeout(r,1500));
      }
      return res.join('\n  '); });
    console.log(out);
    await p.reload(); await p.waitForTimeout(400);
  }
  console.log('ERR',errs); await b.close();
})();
