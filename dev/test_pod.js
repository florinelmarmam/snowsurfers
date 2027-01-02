/* Derdelusul satului: casele cu pod deschis (salt apasat pe rampa) si casa de pe scurtatura, peste care se zboara */
const { chromium, devices } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(); const errs=[]; const ctx = await b.newContext({ ...devices['Pixel 7'] }); const p = await ctx.newPage();
  p.on('pageerror', e => { if (errs.length<4) errs.push(String(e)); });
  await p.goto('file://' + path.resolve(__dirname, '../index.html')); await p.waitForTimeout(300);
  await p.click('#gtRace');
  await p.evaluate(async () => { __game.setTrack(0,1); __game.toLaunch(); __game.push(); __game.crit.length=0; await new Promise(r=>setTimeout(r,1300)); __game.setWx('senin'); __game.racers.forEach(r=>{ if(r!==__game.player) r.z=-900; }); });
  const info = await p.evaluate(()=>({lofts:__game.lofts.map(l=>[l.z, l.sd]), kicks:__game.kicks.map(k=>[Math.round(k.z), +(k.x-__game.cx(k.z)).toFixed(1), +k.hw.toFixed(1)])}));
  console.log('case cu pod', JSON.stringify(info.lofts), 'troian-rampa', JSON.stringify(info.kicks));
  if (info.lofts.length !== 2) errs.push('nu sunt doua case cu pod'); if (info.kicks.length !== 1) errs.push('nu e o casa de sarit pe bifurcatie');
  const pass = async (li, mode, shot) => { const r = p.evaluate(async ([li, mode]) => { const pl=__game.player, l=__game.lofts[li]; pl.z=l.z-45; pl.y=0; pl.vy=0; pl.crash=null; pl.stun=0; pl.dmg=0; pl.loftJ=0; pl.lastJ=-1; pl.boost=0; let jumped=false, top=0, yAt=0, hit=false; const t0=performance.now(), off=mode==='liber' ? -l.sd*3.5 : l.off;
      while(pl.z < l.z+25 && performance.now()-t0 < 8000){ if(pl.crash) hit=true; if(!hit && pl.y===0 && pl.z < l.z-1){ pl.v=22; pl.x=__game.cx(pl.z)+off; pl.vx=0; } if(mode==='salt' && !jumped && pl.z > l.z-13){ jumped=true; __game.jump(); } top=Math.max(top,pl.y); if(!yAt && pl.z>=l.z) yAt=pl.y; pl.dmg=Math.min(pl.dmg,0.5); await new Promise(r=>setTimeout(r,5)); }
      return {mod:mode, lovit:hit, varf:+top.toFixed(1), inPod:+yAt.toFixed(1), mesaj:document.getElementById('toast').textContent}; }, [li, mode]);
    if (shot){ await p.waitForTimeout(shot[0]); await p.screenshot({path: path.resolve(__dirname, shot[1])}); } return r; };
  for (const li of [0, 1]){
    const a = await pass(li, 'salt', li === 1 ? [1350, 'pod_1_salt.png'] : null), c = await pass(li, 'fara salt'), d = await pass(li, 'liber');
    console.log('casa', li, JSON.stringify(a), JSON.stringify(c), JSON.stringify(d));
    if (a.lovit || a.mesaj !== 'Prin pod!') errs.push('casa ' + li + ': saltul de pe rampa nu trece prin pod'); if (a.inPod < 2.8 || a.inPod > 3.7) errs.push('casa ' + li + ': sania nu e la inaltimea podului');
    if (!c.lovit) errs.push('casa ' + li + ': fara salt, nu s-a rasturnat'); if (d.lovit) errs.push('casa ' + li + ': jumatatea libera de drum nu e libera');
  }
  const roof = async (fast, shot) => { const r = p.evaluate(async (fast) => { const pl=__game.player, k=__game.kicks[0], f=__game.forks[2]; pl.z=k.z-40; pl.y=0; pl.vy=0; pl.crash=null; pl.stun=0; pl.dmg=0; pl.kk=0; pl.lastJ=-1; let top=0, hit=false; const t0=performance.now();
      while(pl.z < k.z+75 && performance.now()-t0 < 8000){ if(pl.crash) hit=true; const g=__game.forkGeo(pl.z), c=__game.cx(pl.z); if(!hit && pl.y===0 && g){ const sd=fast?f[2]:-f[2]; pl.v=26; pl.x=c+sd*((g.o*sd+g.g)+__game.hwAt(pl.z))/2; pl.vx=0; } top=Math.max(top,pl.y); pl.dmg=Math.min(pl.dmg,0.5); await new Promise(r=>setTimeout(r,5)); }
      return {ramura:fast?'rapida':'sigura', lovit:hit, varf:+top.toFixed(1), mesaj:document.getElementById('toast').textContent}; }, fast);
    if (shot){ await p.waitForTimeout(shot[0]); await p.screenshot({path: path.resolve(__dirname, shot[1])}); } return r; };
  const r1 = await roof(true, [1900, 'pod_2_peste_casa.png']), r2 = await roof(false);
  console.log('peste casa', JSON.stringify(r1), JSON.stringify(r2));
  if (r1.lovit || r1.varf < 4.5) errs.push('scurtatura: sania nu zboara peste casa'); if (r2.lovit) errs.push('ocolul: lovit');
  for (const [z, n] of [[3018, 'pod_3_casa'], [2878, 'pod_4_troian']]){ await p.evaluate(async (z)=>{ const pl=__game.player, f=__game.forks[2], g=__game.forkGeo(z); const hold=()=>{ pl.z=z; pl.v=0; pl.vx=0; pl.y=0; pl.crash=null; pl.stun=0; pl.x=__game.cx(z)+(g ? f[2]*((g.o*f[2]+g.g)+__game.hwAt(z))/2 : 2.5); }; hold(); window.__h=setInterval(hold,5); await new Promise(r=>setTimeout(r,900)); }, z); await p.screenshot({path: path.resolve(__dirname, n + '.png')}); await p.evaluate(()=>clearInterval(window.__h)); }
  console.log('ERR', errs); await b.close();
})();
