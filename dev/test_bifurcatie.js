/* bifurcatiile de pe toate traseele: nu se suprapun cu alte elemente, ramura rapida e mai rapida, insula impinge sania pe o ramura, adversarii trec */
const { chromium, devices } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(); const errs=[]; const ctx = await b.newContext({ ...devices['Pixel 7'] }); const p = await ctx.newPage();
  p.on('pageerror', e => { if (errs.length<4) errs.push(String(e)); });
  await p.goto('file://' + path.resolve(__dirname, '../index.html')); await p.waitForTimeout(300);
  await p.click('#gtRace');
  const want = [3, 2, 2, 3];
  for (let T=0; T<4; T++){
    const forks = await p.evaluate(async (T) => { __game.setTrack(T,1); __game.toLaunch(); __game.push(); __game.crit.length=0; await new Promise(r=>setTimeout(r,1300)); __game.setWx('senin'); __game.racers.forEach(r=>{ if(r!==__game.player) r.z=-900; });
      const bad=[]; __game.forks.forEach(f=>{ for(let z=f[0]-10; z<=f[0]+f[1]+10; z+=5){ const zn=__game.zoneAt(z); if(__game.bowlGeo(z) || ['tunel','brazi','gheata','lac','lac2','nameti','creasta'].includes(zn) || __game.streams.some(s=>z>s.z-8 && z<s.z+s.len+8)) bad.push(f[0]+':'+Math.round(z)+':'+zn); } });
      const inIsl=__game.obs.filter(o=>{ const g=__game.forkGeo(o.z); return g && g.g>0.5 && Math.abs(o.x-__game.cx(o.z)-g.o) < g.g; }).length;
      return {forks:__game.forks, bad, inIsl}; }, T);
    if (forks.forks.length !== want[T]) errs.push('traseul ' + T + ': ' + forks.forks.length + ' bifurcatii in loc de ' + want[T]);
    if (forks.bad.length) errs.push('traseul ' + T + ': bifurcatie peste alt element: ' + forks.bad.slice(0,3).join(' '));
    if (forks.inIsl) errs.push('traseul ' + T + ': obstacole pe insula');
    const f = forks.forks[0];
    const run = async (side) => p.evaluate(async ([f, side]) => { const pl=__game.player, sv=__game.obs.splice(0); pl.z=f[0]-25; pl.x=__game.cx(pl.z); pl.v=24; pl.vx=0; pl.y=0; pl.crash=null; pl.stun=0; pl.dmg=0; pl.boost=0; pl.walk=false; const t0=performance.now(); let t1=0, t2=0;
      while(pl.z < f[0]+f[1]+5 && performance.now()-t0 < 15000){ const g=__game.forkGeo(pl.z), c=__game.cx(pl.z); if(side){ const inn=g ? g.o*side*f[2]+g.g : 0, out=__game.hwAt(pl.z); pl.x=c+side*f[2]*(inn+out)/2; pl.vx=0; } pl.dmg=0; if(!t1 && pl.z>=f[0]+40) t1=performance.now(); if(!t2 && pl.z>=f[0]+f[1]-40) t2=performance.now(); await new Promise(r=>setTimeout(r,6)); }
      const g=__game.forkGeo(f[0]+f[1]/2); sv.forEach(o=>__game.obs.push(o)); return {timp:+((t2-t1)/1000).toFixed(2), dx:+(pl.x-__game.cx(pl.z)).toFixed(1), lovit:!!pl.crash}; }, [f, side]);
    await run(1);
    const rap = await run(1), sig = await run(-1), mij = await run(0);
    console.log('traseul', T, 'bifurcatii', JSON.stringify(forks.forks), 'rapid', JSON.stringify(rap), 'sigur', JSON.stringify(sig), 'pe mijloc', JSON.stringify(mij));
    if (!(rap.timp < sig.timp*0.93)) errs.push('traseul ' + T + ': ramura rapida nu e cu cel putin 7% mai rapida');
    if (mij.lovit) errs.push('traseul ' + T + ': intrat pe mijloc, rasturnat de insula');
  }
  /* adversarii: o tura pe primul traseu, numarand loviturile */
  const ai = await p.evaluate(async () => { __game.setTrack(0,1); __game.toLaunch(); __game.push(); const t0=Date.now(); const R=__game.racers.filter(r=>r!==__game.player); const side={};
    while(Date.now()-t0 < 200000 && !R.every(r=>r.finished)){ R.forEach(r=>{ const g=__game.forkGeo(r.z); if(g && g.k>0.9) side[r.def.kind+g.i]=(r.x-__game.cx(r.z)-g.o)*g.s>0?'R':'S'; }); await new Promise(r=>setTimeout(r,300)); }
    return {gata:R.every(r=>r.finished), timp:R.map(r=>Math.round(r.time||0)), ramuri:side}; });
  console.log('adversari', JSON.stringify(ai)); if (!ai.gata) errs.push('adversarii nu au terminat tura');
  const vals = Object.values(ai.ramuri); if (!vals.includes('R') || !vals.includes('S')) errs.push('adversarii au luat toti aceeasi ramura');
  console.log('ERR', errs); await b.close();
})();
