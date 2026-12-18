/* ===================================================================================
   ONDO CORE - Wiederholte Durchgaenge durch die alten Spiele (13.12.2026, Ondos Vorgabe):
   "Bei jedem Durchgang soll er so starten, als wuerde er ein neues Spiel bewerten - nur das, was er lernt, bleibt, nicht das Ergebnis.
    Dadurch lernt er, wie er das Gelernte richtig einsetzt und ob es stimmt. Wird er beim Tippen mit dem gelernten Stand schlechter,
    macht er etwas falsch."
   Damit die Pruefung ehrlich bleibt, gilt: Eine Lehre wird NIE an den Spielen geprueft, aus denen sie entstanden ist.
     - Die Pruefspiele (jede Vorhersage vor dem Spiel entstanden) werden nach Jahren in Bloecke geteilt.
     - Fuer jedes Jahr lernt der Core seine Lehren NUR aus den anderen Jahren und tippt dieses Jahr damit - ohne dessen Ergebnisse.
     - Durchgang fuer Durchgang: Er startet neu, nimmt die bisher bestaetigten Lehren mit und probiert neue Lehren-Kandidaten aus
       (die er selbst aus seinen verbleibenden Fehlern ableitet). Ein Kandidat bleibt nur, wenn er ueber alle ausgelassenen Jahre
       nachweislich besser tippt (Huerde, Bonferroni ueber alle Kandidaten aller Durchgaenge). Wird er schlechter, fliegt er raus.
     - Schluss, wenn in einem Durchgang keine neue Lehre mehr haelt.
   Lehren-Arten (keine Merkmalsliste von Claude, beides leitet der Core aus seinen eigenen Fehlern ab):
     kalibrierung  Schaerfe und Verschiebung der eigenen Prozentzahlen (p^a * e^b)
     gruppe        In einer Lage-Gruppe der Fehlerkarte (vom Core selbst gebildet), in der er nachweislich ueberrascht wird:
                   eine eigene Verschiebung der drei Ausgaenge fuer genau diese Lage
   =================================================================================== */
var FL=require('./fehlerlogik.js'), LA=require('./lagen.js'), LL=require('./lagen_lauf.js');

function ll(p,i){ return -Math.log(Math.max(1e-12,p[i])); }
function norm3(w){ var s=w[0]+w[1]+w[2]; return [w[0]/s,w[1]/s,w[2]/s]; }
function verschieben(p, b){ return norm3([p[0], p[1]*Math.exp(b[0]), p[2]*Math.exp(b[1])]); }
/* Verschiebung fuer eine Gruppe lernen (2 Zahlen, Koordinatenabstieg, kleine Daempfung gegen Ausreisser) */
function lerneVerschiebung(spiele){
  var b=[0,0], schritt=0.2; function f(bb){ var s=0; spiele.forEach(function(g){ s+=ll(verschieben(g.p,bb),g.i); }); return s/spiele.length+0.01*(bb[0]*bb[0]+bb[1]*bb[1]); }
  var best=f(b);
  for(var r=0;r<60 && schritt>1e-4;r++){ var besser=false; [0,1].forEach(function(j){ [schritt,-schritt].forEach(function(d){ var t=b.slice(); t[j]+=d; var v=f(t); if(v<best-1e-12){ best=v; b=t; besser=true; } }); }); if(!besser) schritt/=2; }
  return [Math.round(b[0]*1e4)/1e4, Math.round(b[1]*1e4)/1e4];
}
/* Eine Lehre aus Trainingsspielen lernen -> Funktion, die Wahrscheinlichkeiten anpasst */
function lehreLernen(art, training){
  if(art==='kalibrierung'){ var k=FL.lernen(training); return { art:art, k:k, anwenden:function(g,p){ return FL.anwenden(k,p); } }; }
  if(art==='gruppe'){
    var karte=FL.fehlerkarte(training, 40); if(!karte) return null;
    var auff=karte.gruppen.filter(function(x){ return x.auffaellig; }), shifts={};
    if(!auff.length) return { art:art, karte:karte, shifts:shifts, anwenden:function(g,p){ return p; } };
    var jeG={}; training.forEach(function(g){ var gr=FL.gruppeFuer(karte, g.x); if(gr && gr.auffaellig) (jeG[gr.nr]=jeG[gr.nr]||[]).push(g); });
    Object.keys(jeG).forEach(function(nr){ if(jeG[nr].length>=30) shifts[nr]=lerneVerschiebung(jeG[nr]); });
    return { art:art, karte:karte, shifts:shifts, anwenden:function(g,p){ var gr=FL.gruppeFuer(karte, g.x); return gr && shifts[gr.nr] ? verschieben(p, shifts[gr.nr]) : p; } };
  }
  return null;
}
/* Spiele mit den Lehren einer Liste (in Reihenfolge) anpassen; jede Lehre wird auf die bereits angepassten Zahlen gelernt */
function kette(arten, training, test){
  var tr=training.map(function(g){ return { x:g.x, p:g.p, i:g.i, r:g.r }; }), te=test.map(function(g){ return { x:g.x, p:g.p, i:g.i, r:g.r }; }), gelernt=[];
  arten.forEach(function(a){ var L=lehreLernen(a, tr); if(!L) return; gelernt.push(L);
    tr.forEach(function(g){ g.p=L.anwenden(g, g.p); }); te.forEach(function(g){ g.p=L.anwenden(g, g.p); }); });
  return { test:te, lehren:gelernt };
}
/* Ueber alle Jahre: jedes Jahr mit Lehren aus den anderen Jahren getippt. Gibt Verluste je Spiel (Reihenfolge = spiele). */
function kreuz(spiele, arten){
  var jahre={}; spiele.forEach(function(g,ix){ var j=g.r.datum.slice(0,4); (jahre[j]=jahre[j]||[]).push(ix); });
  var v=new Array(spiele.length);
  Object.keys(jahre).forEach(function(j){ var test=jahre[j].map(function(ix){ return spiele[ix]; }), training=spiele.filter(function(g){ return g.r.datum.slice(0,4)!==j; });
    var k=kette(arten, training, test); k.test.forEach(function(g,t){ v[jahre[j][t]]=ll(g.p,g.i); }); });
  return v;
}
/* Die Durchgaenge. kandidaten: Arten, die der Core ausprobieren darf. */
function laufen(spiele, opt){
  opt=opt||{}; var kandidaten=opt.kandidaten||['kalibrierung','gruppe'], maxD=opt.durchgaenge||5;
  var nMax=0; for(var q=kandidaten.length; q>0 && (kandidaten.length-q)<maxD; q--) nMax+=q;   /* Durchgang 1 prueft alle, jeder weitere einen weniger */
  spiele=spiele.filter(function(g){ return g.x && g.p && g.r && g.r.datum; });
  var jahre={}; spiele.forEach(function(g){ jahre[g.r.datum.slice(0,4)]=1; });
  if(Object.keys(jahre).length<3) return { gilt:[], grund:'zu wenige Jahre ('+Object.keys(jahre).length+')' };
  var bestaetigt=[], verlauf=[], versuche=0, roh=spiele.map(function(g){ return ll(g.p,g.i); }), aktuell=roh, mittel=function(a){ return a.reduce(function(s,x){ return s+x; },0)/a.length; };
  verlauf.push({ durchgang:0, lehren:[], verlust:Math.round(mittel(roh)*1e5)/1e5 });
  for(var d=1; d<=maxD; d++){
    var bester=null;
    kandidaten.filter(function(a){ return bestaetigt.indexOf(a)<0; }).forEach(function(a){
      versuche++; var v=kreuz(spiele, bestaetigt.concat([a])), cmp=LA.vergleich(spiele, aktuell, v), z=cmp.standardfehler>0?cmp.differenz/cmp.standardfehler:0;
      var e={ art:a, vorsprung:Math.round(cmp.differenz*1e6)/1e6, z:Math.round(z*100)/100, verlust:Math.round(mittel(v)*1e5)/1e5, v:v };
      if(!bester || e.z>bester.z) bester=e;
    });
    var huerde=LL.zFuer((opt.alpha||0.05)/nMax);   /* Bonferroni ueber die hoechstmoegliche Zahl an Tests (vorab bekannt); Alpha aus dem Pruefbuch */
    if(!bester){ break; }
    var haelt=bester.z>=huerde;
    verlauf.push({ durchgang:d, probiert:bester.art, z:bester.z, huerde:Math.round(huerde*100)/100, haelt:haelt, verlust:haelt?bester.verlust:Math.round(mittel(aktuell)*1e5)/1e5, lehren:haelt?bestaetigt.concat([bester.art]):bestaetigt.slice() });
    if(!haelt) break;
    bestaetigt.push(bester.art); aktuell=bester.v;
  }
  var gesamt=LA.vergleich(spiele, roh, aktuell), zG=gesamt.standardfehler>0?gesamt.differenz/gesamt.standardfehler:0;
  var r={ spiele:spiele.length, jahre:Object.keys(jahre).sort(), gilt:bestaetigt, verlauf:verlauf, versuche:versuche, gegenRoh:{ vorsprung:Math.round(gesamt.differenz*1e6)/1e6, z:Math.round(zG*100)/100 } };
  if(bestaetigt.length){ var k=kette(bestaetigt, spiele, []); r.modell=k.lehren.map(function(L){ return L.art==='kalibrierung'?{ art:L.art, k:L.k }:{ art:L.art, karte:L.karte, shifts:L.shifts }; }); }
  return r;
}
/* Fuer Tipps: bestaetigte Lehren (auf allen Pruefspielen gelernt) auf ein kommendes Spiel anwenden */
function anwenden(modell, x, p){
  (modell||[]).forEach(function(L){
    if(L.art==='kalibrierung') p=FL.anwenden(L.k, p);
    else if(L.art==='gruppe'){ var gr=FL.gruppeFuer(L.karte, x); if(gr && L.shifts[gr.nr]) p=verschieben(p, L.shifts[gr.nr]); }
  });
  return p;
}
function text(r){
  if(r.grund) return 'Durchgaenge: '+r.grund+'.';
  var t='Ich bin in Durchgaengen durch '+r.spiele+' alte Spiele ('+r.jahre[0]+'-'+r.jahre[r.jahre.length-1]+') gegangen; jedes Jahr habe ich nur mit Lehren aus den anderen Jahren getippt, ohne seine Ergebnisse. ';
  r.verlauf.forEach(function(v){ if(!v.durchgang) t+='Start: '+v.verlust+'. '; else t+='Durchgang '+v.durchgang+': Lehre "'+v.probiert+'" '+(v.haelt?'haelt':'haelt nicht')+' (z '+v.z+', Huerde '+v.huerde+')'+(v.haelt?', jetzt '+v.verlust:'')+'. '; });
  if(r.vorwaerts) t+='An neuen Spielen ('+r.vorwaerts.spiele+') mit Lehren '+r.vorwaerts.mitLehren+', ohne '+r.vorwaerts.ohneLehren+'. ';
  return t+(r.gilt.length?'Bestaetigte Lehren: '+r.gilt.join(', ')+' - sie wirken ab jetzt auf meine Tipps.':'Keine Lehre hat in fremden Jahren gehalten; ich tippe weiter ohne Anpassung.');
}
module.exports={ testsHoechstens:function(opt){ opt=opt||{}; var k=(opt.kandidaten||['kalibrierung','gruppe']).length, m=opt.durchgaenge||5, n=0; for(var q=k; q>0 && (k-q)<m; q--) n+=q; return n; },  laufen:laufen, anwenden:anwenden, text:text, kreuz:kreuz, verschieben:verschieben };
