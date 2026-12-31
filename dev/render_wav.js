const { chromium } = require('playwright'); const fs = require('fs');
function wav(samples, path){
  const buf = Buffer.alloc(44 + samples.length*2);
  buf.write('RIFF',0); buf.writeUInt32LE(36+samples.length*2,4); buf.write('WAVEfmt ',8); buf.writeUInt32LE(16,16); buf.writeUInt16LE(1,20); buf.writeUInt16LE(1,22);
  buf.writeUInt32LE(44100,24); buf.writeUInt32LE(88200,28); buf.writeUInt16LE(2,32); buf.writeUInt16LE(16,34); buf.write('data',36); buf.writeUInt32LE(samples.length*2,40);
  samples.forEach((x,i)=> buf.writeInt16LE(Math.round(Math.max(-1,Math.min(1,x))*32767), 44+i*2));
  fs.writeFileSync(path, buf); console.log(path, (samples.length/44100).toFixed(1)+'s');
}
(async () => {
  const b = await chromium.launch(); const p = await b.newPage(); const errs=[];
  p.on('pageerror', e => errs.push(String(e)));
  await p.goto('file://' + require('path').resolve(__dirname, 'harness.html'));
  await p.addScriptTag({path: require('path').resolve(__dirname, 'razz.js')});
  console.log('decodat:', await p.evaluate(async () => { const oc = new OfflineAudioContext(1, 44100, 44100); razzLoad(oc); for (let i=0;i<100 && !razzBuf;i++) await new Promise(r=>setTimeout(r,20)); return razzBuf ? razzBuf.duration.toFixed(2)+' s' : 'ESUAT'; }));
  const gap = n => new Array(Math.round(44100*n)).fill(0); let all = [];
  const one = async (k, sh) => { const a = await p.evaluate(([k,sh]) => render(1.6, () => sayRazz(k, 1, sh)), [k,sh]); let end=a.length-1; while(end>0&&Math.abs(a[end])<0.003) end--; console.log(k, sh, (end/44100).toFixed(2)+'s'); return a.slice(0,end+2000).concat(gap(0.45)); };
  for (const sh of [0,1,2,3]){ for (const k of ['fox','hare','wolf','badger']) all = all.concat(await one(k, sh)); all = all.concat(gap(1.0)); }
  wav(all, require('path').resolve(__dirname, 'out.wav'));
  console.log('ERR', errs); await b.close();
})();
