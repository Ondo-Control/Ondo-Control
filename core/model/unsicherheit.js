/* ===================================================================================
   UNSICHERHEIT (Stufe 4 des Denk-Plans, 2.12.2026) - Kern, ohne Fachwissen und ohne Sprachmodell.
   Der Core gibt zu JEDEM Tipp zwei Angaben, die den Tipp nie ersetzen:
   1. Ergebnismenge mit Abdeckungsgarantie ("Konform"): Mit 90 % Sicherheit liegt das tatsaechliche Ergebnis in dieser Menge.
      Verfahren: Fehlmass s = 1 - p(tatsaechliches Ergebnis) auf eigenen Kalibrierspielen (zeitlich NACH dem Lernen, VOR dem Test);
      Schwelle q = das ceil((n+1)(1-a))-te kleinste Fehlmass; Menge = alle Ergebnisse mit 1 - p <= q, das wahrscheinlichste ist
      immer dabei (nie eine leere Menge). Gilt im Mittel, wenn die Welt gleich bleibt.
   2. Adaptive Variante gegen Aenderungen der Welt (Gibbs/Candes): Nach jedem Spiel wird das Niveau nachgestellt
      a(t+1) = a(t) + g * (a - Fehlgriff(t)); die Abdeckung haelt auf lange Sicht auch bei Drift. Die Wahrscheinlichkeiten selbst
      bleiben unveraendert.
   3. Wackeligkeit der Wahrscheinlichkeit selbst (Bootstrap): B Modelle auf neu gezogenen Lernspielen, Spanne je Klasse.
   Warnlampe: faellt die Abdeckung der letzten Spiele deutlich unter das Ziel, meldet der Core "Sicherheitsangabe nicht mehr verlaesslich".
   Grenze: Annahme ist, dass das Ergebnis eines Spiels bekannt ist, bevor das naechste gerechnet wird.
   =================================================================================== */
var LA=require('./lagen.js'), PS=require('./pruefstand.js'), LL=require('./lagen_lauf.js'), LS=require('./luecken_suche.js');
var TRAIN=LL.TRAINING;

function fehlmasse(lernstand, zeilen){ return zeilen.map(function(z){ return 1-LA.vorhersage(lernstand, z.x)[z.y]; }); }
function schwelle(sortiert, a){          /* ceil((n+1)(1-a))-tes kleinstes Fehlmass; ist die Zahl > n: Menge = alles */
  var n=sortiert.length, r=Math.ceil((n+1)*(1-a));
  return r>n ? Infinity : sortiert[Math.max(0,r-1)];
}
function menge(p, q){
  var best=0, out=[]; p.forEach(function(x,k){ if(x>p[best]) best=k; });
  p.forEach(function(x,k){ if(k===best || 1-x<=q) out.push(k); });
  return out;
}
function m0(p,q,y){ return menge(p,q).indexOf(y)>=0; }
function sortiere(a){ return a.slice().sort(function(x,y){ return x-y; }); }
/* feste Schwelle, einmal aus den Kalibrierspielen */
function statisch(lernstand, kalib, test, a){
  var q=schwelle(sortiere(fehlmasse(lernstand, kalib)), a), treffer=0, groesse=0, mengen=[], pmax=[];
  test.forEach(function(z){ var p=LA.vorhersage(lernstand, z.x), m=menge(p,q); mengen.push(m); groesse+=m.length; pmax.push(Math.max.apply(null,p)); if(m.indexOf(z.y)>=0) treffer++; });
  return { abdeckung:treffer/test.length, mittlereGroesse:groesse/test.length, schwelle:q, mengen:mengen, pmax:pmax };
}
/* adaptiv: nach jedem Spiel Niveau nachstellen und das neue Fehlmass dazunehmen (Ergebnis bekannt) */
function adaptiv(lernstand, kalib, test, a, gamma, opt){
  opt=opt||{};
  var sc=sortiere(fehlmasse(lernstand, kalib)), q0=schwelle(sc,a), at=a, treffer=0, groesse=0, mengen=[], verlauf=[], fenster=[], lampe=[], F=opt.fenster||300;
  test.forEach(function(z,i){
    var p=LA.vorhersage(lernstand, z.x), q=schwelle(sc, Math.min(0.999,Math.max(0.001,at))), m=menge(p,q), drin=m.indexOf(z.y)>=0;
    mengen.push(m); groesse+=m.length; if(drin) treffer++;
    /* Warnlampe beobachtet die FESTE Schwelle der Kalibrierung: faellt deren Trefferquote, passt die Welt nicht mehr zum Modell */
    fenster.push(m0(p,q0,z.y)?1:0); if(fenster.length>F) fenster.shift();
    lampe.push(fenster.length>=F && (fenster.reduce(function(x,y){ return x+y; },0)/F) < (1-a)-(opt.toleranz||0.08));
    at=at+gamma*(a-(drin?0:1)); verlauf.push(at);
    var s=1-p[z.y], pos=0; while(pos<sc.length && sc[pos]<s) pos++; sc.splice(pos,0,s);
  });
  return { abdeckung:treffer/test.length, mittlereGroesse:groesse/test.length, mengen:mengen, niveauVerlauf:verlauf, warnung:lampe };
}
/* Wackeligkeit: B Modelle auf Ziehungen mit Zuruecklegen aus den Lernspielen */
function bootstrapSpanne(lernen, M, gruppen, test, B, seed){
  var R=PS.rng(seed), ps=[], b;
  for(b=0;b<B;b++){
    var zz=lernen.map(function(){ return lernen[Math.floor(R.u()*lernen.length)]; });
    var m=LS.modellFuer(zz, M, gruppen);
    ps.push(test.map(function(z){ return LA.vorhersage(m, z.x); }));
  }
  var K=ps[0][0].length;
  return test.map(function(z,i){
    var mean=[], sd=[];
    for(var k=0;k<K;k++){ var s=0, q=0; ps.forEach(function(P){ s+=P[i][k]; }); var mu=s/B; ps.forEach(function(P){ q+=Math.pow(P[i][k]-mu,2); }); mean.push(mu); sd.push(Math.sqrt(q/(B-1))); }
    return { p:mean, sd:sd };
  });
}
module.exports={ fehlmasse:fehlmasse, schwelle:schwelle, menge:menge, statisch:statisch, adaptiv:adaptiv, bootstrapSpanne:bootstrapSpanne };
