/* reda sunetele de proba ale etapei 4 intr-un singur .wav: fiecare de doua ori, in ordinea din lista */
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
function wav(samples, file){
  const buf = Buffer.alloc(44 + samples.length*2);
  buf.write('RIFF',0); buf.writeUInt32LE(36+samples.length*2,4); buf.write('WAVEfmt ',8); buf.writeUInt32LE(16,16); buf.writeUInt16LE(1,20); buf.writeUInt16LE(1,22);
  buf.writeUInt32LE(44100,24); buf.writeUInt32LE(88200,28); buf.writeUInt16LE(2,32); buf.writeUInt16LE(16,34); buf.write('data',36); buf.writeUInt32LE(samples.length*2,40);
  samples.forEach((x,i)=> buf.writeInt16LE(Math.round(Math.max(-1,Math.min(1,x))*32767), 44+i*2));
  fs.writeFileSync(file, buf); console.log(file, (samples.length/44100).toFixed(1)+'s');
}
(async () => {
  const b = await chromium.launch(); const p = await b.newPage(); const errs=[];
  p.on('pageerror', e => errs.push(String(e)));
  await p.goto('file://' + path.resolve(__dirname, 'harness.html'));
  await p.addScriptTag({path: path.resolve(__dirname, 'sunete_etapa4.js')});
  const gap = n => new Array(Math.round(44100*n)).fill(0); let all = [], pos = 0;
  const list = [['mistret sforaie', "sayBoar('snore',1)", 3.4], ['mistret ataca', "sayBoar('charge',1)", 1.6], ['mistret lovit', "sayBoar('hit',1)", 1.0], ['avalansa', 'sayAvalanche(1)', 2.6], ['lovitura in stanca', 'sayRock(1)', 1.0]];
  for (const [name, code, dur] of list) for (let k=0;k<2;k++){
    const a = await p.evaluate(([code, dur]) => render(dur, () => eval(code)), [code, dur]);
    const peak = a.reduce((m,x)=>Math.max(m,Math.abs(x)),0);
    console.log(name, '#'+(k+1), 'incepe la', (pos/44100).toFixed(1)+' s', 'varf', peak.toFixed(2));
    all = all.concat(a, gap(0.7)); pos = all.length;
  }
  wav(all, path.resolve(__dirname, 'etapa4_sunete.wav'));
  console.log('ERR', errs); await b.close();
})();
