/* meniul in doua ecrane: face capturi si verifica daca ecranul de reglaje incape fara derulare pe doua marimi de telefon */
const { chromium, devices } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(); const errs=[];
  for (const [name, vp] of [['mare', null], ['mediu', {width:412, height:750}], ['mic', {width:360, height:680}]]){
    const ctx = await b.newContext(vp ? { ...devices['Pixel 7'], viewport: vp } : { ...devices['Pixel 7'] }); const p = await ctx.newPage();
    p.on('pageerror', e => { if (errs.length<5) errs.push(String(e)); });
    await p.goto('file://' + path.resolve(__dirname, '../index.html')); await p.waitForTimeout(900);
    const fit = () => p.evaluate(() => { const m = document.getElementById('menu'); return m.scrollHeight + ' din ' + m.clientHeight + (m.scrollHeight > m.clientHeight + 1 ? ' (SE DERULEAZA)' : ' (incape)'); });
    const port = () => p.evaluate(() => [...document.querySelectorAll('#picker canvas')].map(c => { const d = c.getContext('2d').getImageData(0,0,c.width,c.height).data; let n=0; for (let i=3;i<d.length;i+=4) if (d[i]>0) n++; return n > 500 ? 'da' : 'NU'; }).join(''));
    await p.screenshot({path: path.resolve(__dirname, 'meniu_'+name+'_1_acasa.png')}); console.log(name, 'acasa:', await fit());
    await p.click('#gtRace'); await p.waitForTimeout(300); await p.screenshot({path: path.resolve(__dirname, 'meniu_'+name+'_2_intrecere.png')}); console.log(name, 'intrecere:', await fit(), 'portrete', await port());
    await p.click('#modeMulti'); await p.waitForTimeout(400); await p.screenshot({path: path.resolve(__dirname, 'meniu_'+name+'_3_multi.png')}); console.log(name, 'multi:', await fit());
    await p.click('#btnHome'); await p.waitForTimeout(200); await p.click('#gtSurv'); await p.waitForTimeout(300); await p.screenshot({path: path.resolve(__dirname, 'meniu_'+name+'_4_supr.png')});
    console.log(name, 'supravietuire:', await fit(), 'portrete', await port(), 'multi stins:', await p.evaluate(()=>document.getElementById('modeMulti').disabled));
    await p.click('#btnHelp'); await p.waitForTimeout(300); await p.screenshot({path: path.resolve(__dirname, 'meniu_'+name+'_5_instr.png')});
    await p.click('#tabBtnPlay'); await p.waitForTimeout(200); await p.click('#btnStart'); await p.waitForTimeout(400); console.log(name, 'porneste:', await p.evaluate(()=>!document.getElementById('launch').hidden));
    await ctx.close();
  }
  console.log('ERR',errs); await b.close();
})();
