/* sunet de proba, NU e in joc: ciocnirea cu un tufis - fosnet de frunze uscate si crengute rupte */
function sayBush(vol){
  var ac = audio(); if (!ac) return;
  out(ac);
  var t = ac.currentTime + 0.02, v = vol || 1, i;
  puff(ac, t, 0.42, 5200, 0.55*v); puff(ac, t + 0.02, 0.5, 2600, 0.4*v);                  /* fosnetul mare, la intrare */
  for (i=0;i<14;i++) puff(ac, t + 0.03 + i*0.034 + Math.random()*0.02, 0.03 + Math.random()*0.03, 3000 + Math.random()*5000, (0.5 - i*0.025)*v);   /* frunze care se freaca */
  for (i=0;i<4;i++) puff(ac, t + 0.05 + i*0.09 + Math.random()*0.04, 0.018, 1400 + Math.random()*900, 0.5*v);   /* crengute care trosnesc */
  puff(ac, t + 0.02, 0.16, 320, 0.45*v);                                                  /* izbitura moale */
  puff(ac, t + 0.45, 0.4, 6000, 0.12*v);                                                  /* frunzele se aseaza */
}
