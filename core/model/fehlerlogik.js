/* ===================================================================================
   ONDO CORE - Fehler-Logik bewerten und bestaetigte Fehler korrigieren (13.12.2026, Ondo: "warum wird diese Logik nicht bewertet").
   Die Fehlerarten, die der Core selbst eingetragen hat (spiel_lehren.json), werden an den 5.928 Pruefspielen VOR dem
   Stichtag geprueft (dort ist jede Vorhersage vor dem Spiel entstanden, der Ausgang bekannt), nicht nur an den wenigen
   Archivspielen mit Zahlen:
     spiel-sicher-falsch          Bin ich bei 60 % und mehr Sicherheit seltener richtig, als ich behaupte?
     spiel-ueberraschung          Tritt ein Ausgang, dem ich unter 20 % gebe, oefter ein, als ich behaupte?
     kalibrierung-band-abweicht   Weicht ein Prozentband (je Ausgang) von der Wirklichkeit ab?
   Bestaetigt heisst: Abweichung mit z ueber der Huerde (Bonferroni ueber alle Teilpruefungen dieses Laufs).
   Korrektur: Eine Kalibrierung mit drei Zahlen (Schaerfe a, Verschiebung Remis b1, Verschiebung Auswaertssieg b2):
     p_neu(i) ~ p(i)^a * exp(b_i). Sie wird auf der ERSTEN Haelfte der Pruefspiele gelernt und auf der ZWEITEN gemessen
   (gleiche Huerde wie jedes Merkmal). Nur wenn sie dort besser ist, gilt sie und wird auf die Tipps angewandt; die
   Wirkung an neuen Spielen misst das Prognose-Archiv weiter (Tipp mit und ohne Korrektur).
   Kein Blick auf versiegelte Spiele.
   =================================================================================== */
var LA=require('./lagen.js'), LL=require('./lagen_lauf.js');
var AUSG=['Heimsieg','Remis','Auswaertssieg'], BAND=[[0,0.1],[0.1,0.2],[0.2,0.3],[0.3,0.4],[0.4,0.5],[0.5,0.6],[0.6,0.7],[0.7,0.8],[0.8,1.01]];

/* Teilpruefung: behauptet (Summe p), eingetreten (Anzahl), Varianz (Summe p(1-p)) -> z (positiv = tritt oefter ein als behauptet) */
function zwert(beh, ein, varianz){ return varianz>0 ? (ein-beh)/Math.sqrt(varianz) : 0; }
function pruefeMenge(liste){ var b=0, e=0, v=0; liste.forEach(function(a){ b+=a.p; e+=a.ein?1:0; v+=a.p*(1-a.p); }); return { n:liste.length, behauptet:liste.length?b/liste.length:null, echt:liste.length?e/liste.length:null, z:zwert(b,e,v) }; }

/* spiele: [{ p:[h,d,a], i:Ausgang 0/1/2, r:{ datum, liga } }] */
function bewerten(spiele){
  var tests=[], aussagen=[];
  spiele.forEach(function(s){ s.p.forEach(function(p,i){ aussagen.push({ p:p, ein:s.i===i, i:i }); }); });
  var sicher=spiele.filter(function(s){ return Math.max.apply(null,s.p)>=0.6; }).map(function(s){ var m=s.p.indexOf(Math.max.apply(null,s.p)); return { p:s.p[m], ein:s.i===m }; });
  var ueb=aussagen.filter(function(a){ return a.p<0.2; });
  tests.push(Object.assign({ art:'spiel-sicher-falsch', frage:'Bei 60 % Sicherheit und mehr seltener richtig als behauptet?', richtung:-1 }, pruefeMenge(sicher)));
  tests.push(Object.assign({ art:'spiel-ueberraschung', frage:'Ausgaenge unter 20 % treten oefter ein als behauptet?', richtung:1 }, pruefeMenge(ueb)));
  AUSG.forEach(function(name,i){ BAND.forEach(function(r){
    var l=aussagen.filter(function(a){ return a.i===i && a.p>=r[0] && a.p<r[1]; }); if(l.length<30) return;
    tests.push(Object.assign({ art:'kalibrierung-band-abweicht', frage:name+' '+Math.round(r[0]*100)+'-'+Math.min(100,Math.round(r[1]*100)-1)+' %', richtung:0 }, pruefeMenge(l)));
  }); });
  var huerde=LL.zFuer(0.05/Math.max(1,tests.length)*(1));   /* einseitig je Test, Bonferroni ueber alle Teilpruefungen */
  tests.forEach(function(t){ var zz=t.richtung===0?Math.abs(t.z):t.z*t.richtung; t.huerde=Math.round(huerde*100)/100; t.bestaetigt=zz>=huerde; t.z=Math.round(t.z*100)/100; t.behauptet=t.behauptet===null?null:Math.round(t.behauptet*1000)/1000; t.echt=t.echt===null?null:Math.round(t.echt*1000)/1000; });
  var arten={};
  tests.forEach(function(t){ var a=arten[t.art]=arten[t.art]||{ geprueft:0, bestaetigt:0, tests:[] }; a.geprueft++; if(t.bestaetigt) a.bestaetigt++; a.tests.push(t); });
  return { spiele:spiele.length, huerde:Math.round(huerde*100)/100, arten:arten };
}

/* Kalibrierung */
function anwenden(k, p){
  if(!k) return p.slice();
  var w=[0,1,2].map(function(i){ return Math.pow(Math.max(1e-9,p[i]), k.a)*Math.exp(i===0?0:(i===1?k.b1:k.b2)); }), s=w[0]+w[1]+w[2];
  return w.map(function(x){ return x/s; });
}
function verlust(k, spiele){ var s=0; spiele.forEach(function(g){ s-=Math.log(Math.max(1e-12, anwenden(k,g.p)[g.i])); }); return s/spiele.length; }
/* Kleine Suche ohne Zufall: Koordinatenabstieg mit schrumpfender Schrittweite */
function lernen(spiele){
  var k={ a:1, b1:0, b2:0 }, best=verlust(k, spiele), schritt=0.2;
  for(var runde=0; runde<60 && schritt>1e-4; runde++){
    var besser=false;
    ['a','b1','b2'].forEach(function(n){ [schritt,-schritt].forEach(function(d){ var t=Object.assign({}, k); t[n]+=d; if(t.a<0.3||t.a>3) return; var v=verlust(t, spiele); if(v<best-1e-12){ best=v; k=t; besser=true; } }); });
    if(!besser) schritt/=2;
  }
  return { a:Math.round(k.a*1e4)/1e4, b1:Math.round(k.b1*1e4)/1e4, b2:Math.round(k.b2*1e4)/1e4 };
}
/* Lernen auf der ersten Haelfte (nach Datum), messen auf der zweiten; gilt nur bei bestandener Huerde. */
function korrektur(spiele, huerde){
  var s=spiele.slice().sort(function(a,b){ return a.r.datum<b.r.datum?-1:a.r.datum>b.r.datum?1:0; }), h=Math.floor(s.length/2), a=s.slice(0,h), b=s.slice(h);
  if(a.length<300 || b.length<300) return { gilt:false, grund:'zu wenige Spiele' };
  var k=lernen(a), v0=b.map(function(g){ return -Math.log(Math.max(1e-12,g.p[g.i])); }), v1=b.map(function(g){ return -Math.log(Math.max(1e-12,anwenden(k,g.p)[g.i])); });
  var v=LA.vergleich(b, v0, v1), z=v.standardfehler>0?v.differenz/v.standardfehler:0;
  var r={ gelerntAuf:a.length, gemessenAuf:b.length, abHaelfte:b[0].r.datum, k:k, vorsprung:Math.round(v.differenz*1e6)/1e6, standardfehler:Math.round(v.standardfehler*1e7)/1e7, z:Math.round(z*100)/100, huerde:Math.round(huerde*100)/100 };
  r.gilt=z>=huerde;
  if(r.gilt) r.kAlle=lernen(s);   /* fuer die Tipps: auf allen Pruefspielen neu gelernt */
  return r;
}
function text(b, k){
  var t='Ich habe meine Fehler-Logik an '+b.spiele+' Pruefspielen bewertet. ';
  Object.keys(b.arten).forEach(function(n){ var a=b.arten[n], beisp=a.tests.filter(function(x){ return x.bestaetigt; })[0];
    t+=n+': '+(a.bestaetigt?'bestaetigt ('+a.bestaetigt+' von '+a.geprueft+(beisp?'; z. B. '+beisp.frage+': behauptet '+Math.round(beisp.behauptet*100)+' %, eingetreten '+Math.round(beisp.echt*100)+' %':'')+')':'nicht bestaetigt ('+a.geprueft+' Pruefung(en))')+'. '; });
  t+=k.gilt?'Korrektur gilt (an der zweiten Haelfte '+k.vorsprung+' besser, z '+k.z+'); sie wirkt ab jetzt auf meine Tipps und wird an neuen Spielen nachgemessen.':'Keine Korrektur: '+(k.grund||'an der zweiten Haelfte nicht nachweislich besser (z '+k.z+', Huerde '+k.huerde+')')+'.';
  return t;
}
module.exports={ bewerten:bewerten, korrektur:korrektur, anwenden:anwenden, lernen:lernen, text:text };
