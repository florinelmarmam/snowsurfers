const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs=[]; const ctx = await b.newContext({ ...devices['Pixel 7'] }); const p = await ctx.newPage();
  p.on('pageerror', e => { if (errs.length<3) errs.push(String(e)); });
  await p.goto('file://' + require('path').resolve(__dirname, '../index.html')); await p.waitForTimeout(500);
  await p.screenshot({path: require('path').resolve(__dirname, 'ch_menu.png'), clip:{x:0,y:640,width:412,height:150}});
  const setup = async (fn) => { await p.evaluate(async (fn)=>{ __game.setTrack(0,1); __game.toLaunch(); __game.push(); __game.obs.length=0; __game.crit.length=0; await new Promise(r=>setTimeout(r,150));
      const pl=__game.player, R=__game.racers; clearInterval(window.__h);
      window.__h=setInterval(()=>{ pl.z=500; pl.v=0; pl.x=__game.cx(500); let k=0; R.forEach((r,i)=>{ if(r!==pl){ r.z=504.5+k*0.6; r.x=__game.cx(504)+(k-1)*2.3; r.v=0; r.vx=0; r.stun=0; r.crash=null; r.off=null; k++; } }); },5);
      await new Promise(r=>setTimeout(r,200)); eval(fn); await new Promise(r=>setTimeout(r,160)); }, fn); };
  await setup("0");
  await p.screenshot({path: require('path').resolve(__dirname, 'ch_back.png'), clip:{x:0,y:330,width:412,height:300}});
  await setup("let k=0; __game.racers.forEach(r=>{ if(r!==__game.player){ __game.emote(__game.racers.indexOf(r), k==1?'razz':'hit'); r.look = k==0?1:(k==2?-1:1); k++; } })");
  await p.screenshot({path: require('path').resolve(__dirname, 'ch_faces.png'), clip:{x:0,y:330,width:412,height:300}});
  console.log('ERR',errs); await b.close();
})();
