/* reda sunetul de proba al tufisului in dev/tufis_sunet.wav, de trei ori */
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
  await p.addScriptTag({path: path.resolve(__dirname, 'sunet_tufis.js')});
  let all = [];
  for (let k=0;k<3;k++){ const a = await p.evaluate(() => render(1.1, () => sayBush(1)));
    console.log('tufis #'+(k+1), 'varf', a.reduce((m,x)=>Math.max(m,Math.abs(x)),0).toFixed(2)); all = all.concat(a, new Array(30870).fill(0)); }
  wav(all, path.resolve(__dirname, 'tufis_sunet.wav'));
  console.log('ERR', errs); await b.close();
})();
