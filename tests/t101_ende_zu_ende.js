/* (t101) Punkt 7 der Gesamtpruefung (15.12.2026): Abnahme von Anfang bis Ende auf kuenstlichen Spielen.
   Kette: Pruefung ueber Zeitfenster -> Champion -> Produktionstraining (lagen_produktion) -> Tipp auf Spielen, die nie gesehen wurden.
   Fall A: echtes verstecktes Signal. Der Core muss es finden und auf neuen Spielen messbar besser tippen als das Grundmodell.
   Fall B (Kontrollfall): kein Signal. Der Core darf nichts aufnehmen, nichts "Merkmalsgewinn" nennen und nicht schlechter tippen als das Grundmodell.
   Faellt Fall A durch, ist die Kette kaputt. Faellt Fall B durch, taeuscht die Kette einen Gewinn vor. */
var u=require('./umgebung.js'), LA=require('../core/model/lagen.js'), LL=require('../core/model/lagen_lauf.js'), P=require('../core/model/lagen_produktion.js');
function rng(seed){ var s=seed>>>0; return function(){ s=(s*1664525+1013904223)>>>0; return s/4294967296; }; }
function normal(r){ var a=0; for(var i=0;i<12;i++) a+=r(); return a-6; }
var BASIS=[0.45,0.27,0.28];
function baue(seed, jahre, proJahr, regel){
  var R=rng(seed), a=[];
  jahre.forEach(function(j){ for(var i=0;i<proJahr;i++){
    var x={ lnH:Math.log(BASIS[0]), lnD:Math.log(BASIS[1]), lnA:Math.log(BASIS[2]) };
    ['dPpg3','dPpg5','dPpg10','dGd5','dGd10','dOrt','dRuhe','dSaisonPpg','dSaisonGd','dElo','tempo10'].forEach(function(k){ x[k]=normal(R); });
    var s=regel(x), lg=[Math.log(BASIS[0])+s, Math.log(BASIS[1]), Math.log(BASIS[2])-s], e=lg.map(Math.exp), t=e[0]+e[1]+e[2], p=e.map(function(v){ return v/t; });
    var u1=R(), y=u1<p[0]?0:(u1<p[0]+p[1]?1:2), d=new Date(Date.UTC(j,0,1)+Math.floor(i*364/proJahr)*86400000).toISOString().slice(0,10);
    a.push({ x:x, y:y, wahr:p, mitAufst:false, r:{ id:'k'+j+'-'+i, liga:'t.1', datum:d, rolle:'lernen', heimKey:'h'+i, gastKey:'g'+i, th:0, tg:0 } });
  } });
  return a;
}
var STICH='2023-01-01', OPT={ maxRunden:150, geduld:150, lernrate:1, bremse:0.0001 }, GRUPPEN=['staerke','form','ort','ruhe','tempo'];
function kette(regel, seed){
  var alt=baue(seed, [2019,2020,2021,2022], 2500, regel), neu=baue(seed+1000, [2023], 2500, regel);
  var folgen=LL.folgenBauen(alt, STICH, 3), lernen=alt.filter(function(z){ return z.r.datum<'2022-01-01'; }), pruefen=alt.filter(function(z){ return z.r.datum>='2022-01-01'; });
  var m=LL.waehle('alle', lernen, pruefen, GRUPPEN, OPT, folgen, null, '2026-12-15');
  var prod=P.produktion(alt, { mengen:[m] }, '2022-12-31', OPT, STICH)[0];
  var basis=P.produktion(alt, { mengen:[{ menge:'alle', gewaehlt:[] }] }, '2022-12-31', OPT, STICH)[0];
  function verlust(l){ var s=0; neu.forEach(function(z){ s+=-Math.log(Math.max(1e-12, LA.vorhersage(l, z.x)[z.y])); }); return s/neu.length; }
  var opt=0; neu.forEach(function(z){ opt+=-Math.log(z.wahr[z.y]); }); opt/=neu.length;
  return { m:m, prod:prod, vProd:verlust(prod), vBasis:verlust(basis), optimum:opt };
}
u.block('Fall A: echtes verstecktes Signal');
var A=kette(function(x){ return 1.1*x.dElo+0.6*x.dPpg5; }, 21);
u.pruef('Wahl enthaelt staerke und form: '+JSON.stringify(A.m.gewaehlt), A.m.gewaehlt.indexOf('staerke')>=0 && A.m.gewaehlt.indexOf('form')>=0);
u.pruef('Champion ist die gewaehlte Wahl (erster Champion)', A.m.champion.aktion==='erstes' && A.m.champion.champion.gruppen.length===A.m.gewaehlt.length);
u.pruef('Produktion meldet Merkmalsgewinn', A.prod.merkmalsgewinn===true);
u.pruef('auf nie gesehenen Spielen deutlich besser als das Grundmodell ('+A.vProd.toFixed(4)+' gegen '+A.vBasis.toFixed(4)+')', A.vBasis-A.vProd>0.05);
u.pruef('und nahe am Optimum ('+A.optimum.toFixed(4)+')', A.vProd-A.optimum<0.02);
u.block('Fall B: Kontrollfall ohne Signal');
var B=kette(function(){ return 0; }, 22);
u.pruef('nichts gewaehlt: '+JSON.stringify(B.m.gewaehlt), B.m.gewaehlt.length===0);
u.pruef('Produktion meldet KEINEN Merkmalsgewinn', B.prod.merkmalsgewinn===false);
u.pruef('auf nie gesehenen Spielen nicht schlechter als das Grundmodell ('+B.vProd.toFixed(4)+' gegen '+B.vBasis.toFixed(4)+')', B.vProd-B.vBasis<0.003);
process.exit(u.bilanz()?1:0);
