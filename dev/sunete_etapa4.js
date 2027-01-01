/* sunetele de proba pentru etapa 4 (NU sunt inca in index.html: intai se valideaza ca .wav).
   Folosesc functiile din harness.html: vox, puff, thud, out, audio. */
function sayBoar(mode, vol){
  var ac = audio(); if (!ac) return;
  out(ac);
  var t = ac.currentTime + 0.02, v = vol || 1, j = 0.94 + Math.random()*0.12, i;
  if (mode === 'snore'){                             /* sforait: "hrrrr" gros la inspir, "pfuuu" moale la expir, de doua ori */
    for (i=0;i<2;i++){
      vox(ac, t + i*1.5, {d:0.75, p:[[0, 62*j], [0.5, 78*j], [1, 66*j]], v:'o', vol:0.5*v, rasp:true, trem:24, tract:0.62, att:0.12});
      puff(ac, t + i*1.5, 0.75, 260, 0.22*v);
      puff(ac, t + i*1.5 + 0.85, 0.5, 900, 0.16*v);
    }
  } else if (mode === 'charge'){                     /* atac: trei grohaituri scurte, apoi un guitat ascutit */
    for (i=0;i<3;i++){
      vox(ac, t + i*0.15, {d:0.11, p:[[0, 105*j], [1, 88*j]], v:'o', vol:0.6*v, rasp:true, trem:45, tract:0.7});
      puff(ac, t + i*0.15, 0.1, 420, 0.25*v);
    }
    vox(ac, t + 0.5, {d:0.6, p:[[0, 520*j], [0.25, 980*j], [0.7, 900*j], [1, 480*j]], v:'ie', vol:0.5*v, rasp:true, trem:38, tract:0.95});
  } else {                                           /* lovit sau trezit: un grohait lung, suparat */
    vox(ac, t, {d:0.5, p:[[0, 120*j], [0.3, 150*j], [1, 80*j]], v:'oa', vol:0.65*v, rasp:true, trem:32, tract:0.68});
    puff(ac, t, 0.45, 380, 0.28*v);
  }
}
function sayAvalanche(vol){                          /* huruit lung care creste si se stinge, cu bufnituri de bolovani */
  var ac = audio(); if (!ac) return;
  out(ac);
  var t = ac.currentTime + 0.02, v = vol || 1, i;
  puff(ac, t, 2.0, 90, 0.9*v); puff(ac, t + 0.1, 1.7, 260, 0.5*v); puff(ac, t + 0.2, 1.3, 1400, 0.16*v);
  for (i=0;i<5;i++) thud(ac, t + 0.35 + i*0.22 + Math.random()*0.08, (0.5 - i*0.07)*v);
}
function sayRock(vol){                               /* izbitura in stanca: trosnet sec, apoi bufnitura */
  var ac = audio(); if (!ac) return;
  out(ac);
  var t = ac.currentTime + 0.02, v = vol || 1;
  puff(ac, t, 0.05, 3200, 0.6*v); puff(ac, t + 0.01, 0.12, 900, 0.5*v); thud(ac, t + 0.02, 0.9*v);
  puff(ac, t + 0.12, 0.35, 1800, 0.14*v);
}
