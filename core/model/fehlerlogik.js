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
function bewerten(spiele, alphaJeTest){   /* alphaJeTest: aus dem Pruefbuch; ohne Angabe Bonferroni ueber 5 % */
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
  var huerde=LL.zFuer(alphaJeTest||0.05/Math.max(1,tests.length));   /* einseitig je Test */
  tests.forEach(function(t){ var zz=t.richtung===0?Math.abs(t.z):t.z*t.richtung; t.huerde=Math.round(huerde*100)/100; t.bestaetigt=zz>=huerde; t.z=Math.round(t.z*100)/100; t.behauptet=t.behauptet===null?null:Math.round(t.behauptet*1000)/1000; t.echt=t.echt===null?null:Math.round(t.echt*1000)/1000; });
  var arten={};
  tests.forEach(function(t){ var a=arten[t.art]=arten[t.art]||{ geprueft:0, bestaetigt:0, tests:[] }; a.geprueft++; if(t.bestaetigt) a.bestaetigt++; a.tests.push(t); });
  return { spiele:spiele.length, tests:tests.length, huerde:Math.round(huerde*100)/100, arten:arten };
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
/* Trainingsraum fuer die Korrektur (Ondo 13.12.: "Training mit alten Spielen, bis er gut genug ist"): Runden = Kalendermonate.
   In jeder Runde gilt die Korrektur, die NUR aus allen frueheren Runden gelernt wurde; danach lernt der Core die Runde dazu und geht
   mit dem neuen Stand in die naechste. Die ersten 12 Runden sind Einlauf. Gemessen wird ueber alle Runden danach gegen die rohe Zahl.
   Gut genug = ueber alle Runden nachweislich besser (Huerde). Die Lernkurve je Jahr zeigt, ob der Core mit mehr Training besser wird. */
function korrekturRunden(spiele, huerde, einlauf){
  einlauf=einlauf||12;
  var s=spiele.slice().sort(function(a,b){ return a.r.datum<b.r.datum?-1:a.r.datum>b.r.datum?1:0; }), monate=[], jeM={};
  s.forEach(function(g){ var m=g.r.datum.slice(0,7); if(!jeM[m]){ jeM[m]=[]; monate.push(m); } jeM[m].push(g); });
  if(monate.length<einlauf+6) return { gilt:false, grund:'zu wenige Runden ('+monate.length+')', runden:monate.length };
  var bisher=[], gemessen=[], v0=[], v1=[], jahre={}, k=null;
  monate.forEach(function(m, i){
    if(i>=einlauf){ k=lernen(bisher); jeM[m].forEach(function(g){ var a=-Math.log(Math.max(1e-12,g.p[g.i])), b=-Math.log(Math.max(1e-12,anwenden(k,g.p)[g.i])); gemessen.push(g); v0.push(a); v1.push(b); var j=jahre[m.slice(0,4)]=jahre[m.slice(0,4)]||{ n:0, d:0 }; j.n++; j.d+=a-b; }); }
    bisher=bisher.concat(jeM[m]);
  });
  var v=LA.vergleich(gemessen, v0, v1), z=v.standardfehler>0?v.differenz/v.standardfehler:0;
  var r={ art:'Trainingsraum', runden:monate.length, einlauf:einlauf, gemesseneRunden:monate.length-einlauf, gemessenAuf:gemessen.length, vorsprung:Math.round(v.differenz*1e6)/1e6, standardfehler:Math.round(v.standardfehler*1e7)/1e7, z:Math.round(z*100)/100, huerde:Math.round(huerde*100)/100,
    lernkurve:Object.keys(jahre).sort().map(function(j){ return { jahr:j, spiele:jahre[j].n, vorsprungJeSpiel:Math.round(jahre[j].d/jahre[j].n*1e5)/1e5 }; }), letzteKorrektur:k };
  r.gilt=z>=huerde; if(r.gilt) r.kAlle=lernen(s);
  return r;
}
/* Fehlerkarte: Der Core teilt seine Pruefspiele selbst in Gruppen aehnlicher Lagen ein (alle Zahlen, die er ueber ein Spiel kennt,
   standardisiert; k-Mittel mit fester Startwahl, keine Zufallszahl). Je Gruppe: wie viel ueberraschter er war, als er selbst erwartet hat
   (Verlust minus erwarteter Verlust = Entropie der eigenen Wahrscheinlichkeiten). Ist das in einer Gruppe nachweislich mehr als 0, fehlt
   dem Core dort eine Information, die er noch nicht kennt - welche, weiss er nicht; er weiss nur WO. Keine vorgegebene Merkmalsliste. */
function fehlerkarte(spiele, k, ligaName){
  k=k||40; var namen=null, mittel={}, sd={};
  spiele=spiele.filter(function(g){ return g.x; }); if(spiele.length<k*30) return null;
  namen=Object.keys(spiele[0].x).filter(function(n){ return spiele.every(function(g){ return typeof g.x[n]==='number' && isFinite(g.x[n]); }); });
  namen.forEach(function(n){ var s=0, q=0; spiele.forEach(function(g){ s+=g.x[n]; q+=g.x[n]*g.x[n]; }); mittel[n]=s/spiele.length; sd[n]=Math.sqrt(Math.max(1e-12,q/spiele.length-mittel[n]*mittel[n])); });
  function vek(x){ return namen.map(function(n){ return (typeof x[n]==='number'&&isFinite(x[n])?(x[n]-mittel[n])/sd[n]:0); }); }
  var V=spiele.map(function(g){ return vek(g.x); }), C=[], i, j, zu=new Array(V.length);
  for(i=0;i<k;i++) C.push(V[Math.floor((i+0.5)*V.length/k)].slice());
  function naechster(v){ var b=0, bd=Infinity; for(var c=0;c<C.length;c++){ var d=0; for(var t=0;t<v.length;t++){ var e=v[t]-C[c][t]; d+=e*e; } if(d<bd){ bd=d; b=c; } } return b; }
  for(var it=0; it<15; it++){
    for(i=0;i<V.length;i++) zu[i]=naechster(V[i]);
    var sum=C.map(function(){ return new Array(namen.length).fill(0); }), n=new Array(k).fill(0);
    for(i=0;i<V.length;i++){ n[zu[i]]++; for(j=0;j<namen.length;j++) sum[zu[i]][j]+=V[i][j]; }
    for(i=0;i<k;i++) if(n[i]) for(j=0;j<namen.length;j++) C[i][j]=sum[i][j]/n[i];
  }
  var gruppen=C.map(function(){ return { n:0, ueber:0, q:0, ligen:{} }; });
  spiele.forEach(function(g,ii){ var p=g.p, ent=-(p[0]*Math.log(p[0])+p[1]*Math.log(p[1])+p[2]*Math.log(p[2])), r=-Math.log(Math.max(1e-12,p[g.i]))-ent, G=gruppen[zu[ii]]; G.n++; G.ueber+=r; G.q+=r*r; var lg=(g.r&&g.r.liga)||'?'; G.ligen[lg]=(G.ligen[lg]||0)+1; });
  var huerde=require('./lagen_lauf.js').zFuer(0.05/k);
  gruppen.forEach(function(G,gi){ var m=G.n?G.ueber/G.n:0, v=G.n>1?(G.q/G.n-m*m):0; G.z=G.n>1&&v>0?Math.round(m/Math.sqrt(v/G.n)*100)/100:0; G.mehrUeberraschung=Math.round(m*1e4)/1e4; G.auffaellig=G.z>=huerde && G.n>=30;
    G.hauptligen=Object.keys(G.ligen).sort(function(a,b){ return G.ligen[b]-G.ligen[a]; }).slice(0,3); delete G.ueber; delete G.q;
    G.ligenNamen=G.hauptligen.map(function(l){ return ligaName?ligaName(l):l; }); G.suchwoerter=['football'].concat(G.hauptligen.slice(0,1).map(function(l){ return ligaName?ligaName(l):l; })).concat(['match','data']); G.nr=gi; });
  return { namen:namen, mittel:mittel, streuung:sd, zentren:C.map(function(c){ return c.map(function(v){ return Math.round(v*1e4)/1e4; }); }), gruppen:gruppen, huerde:Math.round(huerde*100)/100, spiele:spiele.length };
}
/* Welche Gruppe ist einem kommenden Spiel am naechsten? */
function gruppeFuer(karte, x){
  if(!karte || !x) return null; var da=karte.namen.filter(function(n){ return typeof x[n]==='number' && isFinite(x[n]); }).length; if(da<0.8*karte.namen.length) return null;   /* zu wenig bekannt: keine Gruppe raten */
  var v=karte.namen.map(function(n){ return (typeof x[n]==='number'&&isFinite(x[n])?(x[n]-karte.mittel[n])/karte.streuung[n]:0); }), b=0, bd=Infinity;
  karte.zentren.forEach(function(c,ci){ var d=0; for(var t=0;t<v.length;t++){ var e=v[t]-c[t]; d+=e*e; } if(d<bd){ bd=d; b=ci; } });
  return karte.gruppen[b];
}
function text(b, k){
  var t='Ich habe meine Fehler-Logik an '+b.spiele+' Pruefspielen bewertet. ';
  Object.keys(b.arten).forEach(function(n){ var a=b.arten[n], beisp=a.tests.filter(function(x){ return x.bestaetigt; })[0];
    t+=n+': '+(a.bestaetigt?'bestaetigt ('+a.bestaetigt+' von '+a.geprueft+(beisp?'; z. B. '+beisp.frage+': behauptet '+Math.round(beisp.behauptet*100)+' %, eingetreten '+Math.round(beisp.echt*100)+' %':'')+')':'nicht bestaetigt ('+a.geprueft+' Pruefung(en))')+'. '; });
  var wo=k.art==='Trainingsraum'?'im Trainingsraum ueber '+k.gemesseneRunden+' Runden ('+k.gemessenAuf+' Spiele)':'an der zweiten Haelfte';
  t+=k.gilt?'Korrektur gilt ('+wo+' um '+k.vorsprung+' je Spiel besser, z '+k.z+'); sie wirkt ab jetzt auf meine Tipps und wird an neuen Spielen nachgemessen.':'Keine Korrektur: '+(k.grund||wo+' nicht nachweislich besser (z '+k.z+', Huerde '+k.huerde+')')+'.';
  if(k.lernkurve) t+=' Lernkurve je Jahr: '+k.lernkurve.map(function(j){ return j.jahr+' '+(j.vorsprungJeSpiel>0?'+':'')+j.vorsprungJeSpiel; }).join(', ')+'.';
  return t;
}
module.exports={ fehlerkarte:fehlerkarte, gruppeFuer:gruppeFuer, bewerten:bewerten, korrektur:korrektur, korrekturRunden:korrekturRunden, anwenden:anwenden, lernen:lernen, text:text };
