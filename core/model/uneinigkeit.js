/* ===================================================================================
   ONDO CORE - Uneinigkeits-Analyse (Ondo 7.12.2026): Wo irrt der Markt, wo irre ich, und wer hat recht, wenn wir uns widersprechen?
   Ondos Auftrag: Der Core soll SELBST und unabhaengig von Claudes Vorgaben nach Fehlern suchen, auch beim Markt ("der Markt macht auch Fehler").
   Eingabe: Paare { r:{liga,datum}, y (0 Heim,1 Remis,2 Gast), core:[3], markt:[3], x?:{Zahlenmerkmale} } fuer Spiele, deren Ausgang feststeht.
   Teil 1 "wer hatte recht": je Ergebnis (Heim/Remis/Gast) und Groesse des Widerspruchs (Quartile von core - markt) wird die tatsaechliche
          Haeufigkeit mit meiner und der Marktwahrscheinlichkeit verglichen (z-Wert je Seite, Differenz der Log-Loss mit Standardfehler).
   Teil 2 "wo irrt wer": alle Schnitte (Liga, Land, Monat, Wochentag, Stufen meiner und der Marktwahrscheinlichkeit, Stufen des Widerspruchs,
          dazu Zahlenmerkmale x falls vorhanden) werden fuer den MARKT und fuer MICH getrennt geprueft; Fund = Bonferroni-Huerde ueber alle
          Schnitte x Ergebnisse UND in beiden Haelften (nach Datum) gleich gerichtet mit |z| >= 1,96. Jeder Schnitt wird gezaehlt.
   Ehrliche Grenzen: ein Fund heisst "in dieser Lage weicht die Haeufigkeit systematisch von der Wahrscheinlichkeit ab", nicht "hier lohnt sich eine
   Wette": das hiesse Quote, Marge und Einsatz zu pruefen. Kein Fund heisst nur "im erlaubten Suchraum nichts". Ohne Zahlenmerkmale x
   sucht er nur ueber Bereich, Zeit und Wahrscheinlichkeitsstufen; die Merkmale des Fachmoduls sind erst dabei, wenn die Paare x tragen.
   Reine Funktion, kein Netz, keine Uhr.
   =================================================================================== */
var ERG=['Heimsieg','Remis','Auswaertssieg'];
function phi(x){ var t=1/(1+0.2316419*Math.abs(x)), d=0.3989423*Math.exp(-x*x/2), p=d*t*(0.3193815+t*(-0.3565638+t*(1.781478+t*(-1.821256+t*1.330274)))); return x>0?1-p:p; }
function zFuer(alpha){ var lo=0, hi=10; for(var i=0;i<60;i++){ var m=(lo+hi)/2; if(1-phi(m)>alpha) lo=m; else hi=m; } return (lo+hi)/2; }
function r3(x){ return Math.round(x*1000)/1000; }
function r4(x){ return Math.round(x*10000)/10000; }
function ll(p,k){ return -Math.log(Math.max(1e-12,p[k])); }
/* Grenzen einmal berechnen (sortieren nur einmal je Werteliste), dann je Wert nachschlagen */
function grenzen(werte, n){ var s=werte.slice().sort(function(a,b){ return a-b; }), g=[]; for(var i=1;i<n;i++) g.push(s[Math.floor(s.length*i/n)]); return g; }
function stufeVon(g, v){ var b=0; for(var i=0;i<g.length;i++){ if(v>=g[i]) b=i+1; } return b+1; }
/* Summe (y - p) und Varianz fuer ein Ergebnis k ueber eine Liste; z = Summe / Wurzel(Summe p(1-p)) */
function stat(liste, k, wer){ var S=0, V=0; liste.forEach(function(s){ var p=s[wer][k]; S+=(s.y===k?1:0)-p; V+=p*(1-p); }); return { n:liste.length, mittel:liste.length?S/liste.length:0, z:V>0?S/Math.sqrt(V):0 }; }

function analysieren(paare, opt){
  opt=opt||{}; var minN=opt.minN||60;
  if(!paare || paare.length<2*minN) return { schema:1, spiele:paare?paare.length:0, ausreichend:false, hinweis:'Zu wenig Spiele fuer eine Analyse (mindestens '+(2*minN)+').' };
  var sp=paare.map(function(p){ var d=[0,1,2].map(function(k){ return p.core[k]-p.markt[k]; }); return { r:p.r, y:p.y, core:p.core, markt:p.markt, x:p.x||{}, d:d, dmax:Math.max.apply(null,d.map(Math.abs)) }; });
  /* Teil 1: wer hatte recht, nach Ergebnis und Quartil des Widerspruchs */
  var teil1=[];
  for(var k=0;k<3;k++){
    var dk=sp.map(function(s){ return s.d[k]; }), gk=grenzen(dk,4);
    for(var q=1;q<=4;q++){
      var gruppe=sp.filter(function(s){ return stufeVon(gk,s.d[k])===q; }); if(gruppe.length<minN) continue;
      var c=stat(gruppe,k,'core'), m=stat(gruppe,k,'markt'), mittelD=gruppe.reduce(function(a,s){ return a+s.d[k]; },0)/gruppe.length;
      var vc=gruppe.map(function(s){ return ll(s.core,s.y); }), vm=gruppe.map(function(s){ return ll(s.markt,s.y); }), df=vm.map(function(v,i){ return v-vc[i]; });
      var md=df.reduce(function(a,v){ return a+v; },0)/df.length, sd=Math.sqrt(df.reduce(function(a,v){ return a+(v-md)*(v-md); },0)/Math.max(1,df.length-1)), se=sd/Math.sqrt(df.length);
      teil1.push({ ergebnis:ERG[k], quartilWiderspruch:q, n:gruppe.length, mittlererWiderspruchProzentpunkte:r3(mittelD*100),
        abweichungCoreProzentpunkte:r3(c.mittel*100), zCore:r3(c.z), abweichungMarktProzentpunkte:r3(m.mittel*100), zMarkt:r3(m.z),
        vorsprungCoreGegenMarkt:r4(md), standardfehler:r4(se), zVorsprung:se>0?r3(md/se):0,
        zRoh:se>0?md/se:0 });
    }
  }
  /* Wer besser ist, gilt nur mit Bonferroni-Huerde ueber alle Gruppen dieses Teils (kein Zufallsfund bei zwoelf Gruppen) */
  var hu1=Math.round(zFuer(0.05/(2*Math.max(1,teil1.length)))*100)/100;
  teil1.forEach(function(w){ w.besser=Math.abs(w.zRoh)>=hu1?(w.zRoh>0?'Core':'Markt'):'kein Unterschied nachweisbar'; delete w.zRoh; });
  /* Teil 2: Schnitte, getrennt fuer Markt und Core */
  var dims=[];
  function dimKat(name, f){ dims.push({ name:name, f:f }); }
  dimKat('liga', function(s){ return 'Liga '+s.r.liga; });
  dimKat('land', function(s){ return 'Land '+String(s.r.liga).split('.')[0]; });
  dimKat('monat', function(s){ return 'Monat '+String(s.r.datum).slice(5,7); });
  dimKat('wochentag', function(s){ return 'Wochentag '+new Date(s.r.datum+'T00:00:00Z').getUTCDay(); });
  [0,1,2].forEach(function(k){
    var cm=sp.map(function(s){ return s.core[k]; }), mm=sp.map(function(s){ return s.markt[k]; }), dd=sp.map(function(s){ return s.d[k]; });
    var gc=grenzen(cm,5), gm=grenzen(mm,5), gd=grenzen(dd,5);
    dimKat('stufe core '+ERG[k], function(s){ return ERG[k]+' Core-Stufe '+stufeVon(gc,s.core[k])+'/5'; });
    dimKat('stufe markt '+ERG[k], function(s){ return ERG[k]+' Markt-Stufe '+stufeVon(gm,s.markt[k])+'/5'; });
    dimKat('widerspruch '+ERG[k], function(s){ return ERG[k]+' Widerspruch-Stufe '+stufeVon(gd,s.d[k])+'/5'; });
  });
  Object.keys(sp[0].x).forEach(function(n){ var w=sp.map(function(s){ return s.x[n]; }), gx=grenzen(w,5); dimKat(n, function(s){ return n+' Stufe '+stufeVon(gx,s.x[n])+'/5'; }); });
  var schnitte={};
  sp.forEach(function(s){ dims.forEach(function(d){ var key=d.name+'|'+d.f(s); (schnitte[key]=schnitte[key]||{ dim:d.name, name:d.f(s), s:[] }).s.push(s); }); });
  var daten=sp.map(function(s){ return s.r.datum; }).sort(), mitte=daten[Math.floor(daten.length/2)];
  var gepr=[], m=0;
  Object.keys(schnitte).forEach(function(key){
    var c=schnitte[key]; if(c.s.length<minN) return;
    var A=c.s.filter(function(s){ return s.r.datum<mitte; }), B=c.s.filter(function(s){ return s.r.datum>=mitte; });
    for(var e=0;e<3;e++){ m++;
      ['markt','core'].forEach(function(wer){
        var g=stat(c.s,e,wer), a=A.length?stat(A,e,wer):{ z:0 }, b=B.length?stat(B,e,wer):{ z:0 }, g2=stat(c.s,e,wer==='markt'?'core':'markt');
        gepr.push({ wer:wer, dimension:c.dim, schnitt:c.name, ergebnis:ERG[e], n:g.n, abweichungProzentpunkte:r3(g.mittel*100), z:r3(g.z), zHaelfteA:r3(a.z), zHaelfteB:r3(b.z),
          zDerAnderenSeite:r3(g2.z), bestaetigt:false });
      });
    }
  });
  var huerde=Math.round(zFuer(0.05/(2*Math.max(1,m)))*100)/100;   /* Bonferroni ueber alle Schnitte x Ergebnisse (je Seite wird dieselbe Zahl benutzt: streng) */
  gepr.forEach(function(f){ f.bestaetigt=Math.abs(f.z)>=huerde && Math.abs(f.zHaelfteA)>=1.96 && Math.abs(f.zHaelfteB)>=1.96 && Math.sign(f.zHaelfteA)===Math.sign(f.zHaelfteB) && Math.sign(f.z)===Math.sign(f.zHaelfteA); });
  gepr.sort(function(a,b){ return Math.abs(b.z)-Math.abs(a.z); });
  function kopf(wer){ return gepr.filter(function(f){ return f.wer===wer; }); }
  return { schema:1, ausreichend:true, spiele:sp.length, halbierung:mitte, geprueftSchnittXErgebnis:m, huerdeZweiseitig:huerde, mitZahlenmerkmalen:Object.keys(sp[0].x).length>0,
    huerdeWerHatteRecht:hu1, werHatteRecht:teil1,
    fundeMarkt:kopf('markt').filter(function(f){ return f.bestaetigt; }), fundeCore:kopf('core').filter(function(f){ return f.bestaetigt; }),
    auffaelligsteMarkt:kopf('markt').filter(function(f){ return !f.bestaetigt; }).slice(0,5), auffaelligsteCore:kopf('core').filter(function(f){ return !f.bestaetigt; }).slice(0,5),
    hinweis:'Fund = in dieser Lage weicht die tatsaechliche Haeufigkeit systematisch von der Wahrscheinlichkeit ab (beide Haelften, Bonferroni ueber alle geprueften Schnitte). Das ist noch keine Wette: Quote, Marge und Einsatz sind nicht geprueft. Kein Fund heisst nur: im erlaubten Suchraum nichts, nicht: es fehlt nichts.' };
}
/* Kurzer Text fuer den Core (Ich-Form), z. B. fuer Menue oder Bericht */
function text(e){
  if(!e || !e.ausreichend) return 'Ich habe zu wenige Spiele mit Quote und Ergebnis, um zu pruefen, wo ich oder der Markt systematisch danebenliegt.';
  var z=[];
  z.push('Ich habe '+e.spiele+' Spiele mit Quote und Ergebnis ausgewertet ('+e.geprueftSchnittXErgebnis+' Lagen, Huerde z='+e.huerdeZweiseitig+').');
  z.push(e.fundeMarkt.length?('Der Markt weicht in '+e.fundeMarkt.length+' Lage(n) systematisch ab, zum Beispiel: '+e.fundeMarkt[0].schnitt+' | '+e.fundeMarkt[0].ergebnis+' ('+e.fundeMarkt[0].abweichungProzentpunkte+' Prozentpunkte).'):'Ich habe keine Lage gefunden, in der der Markt nachweislich systematisch danebenliegt.');
  z.push(e.fundeCore.length?('Ich selbst weiche in '+e.fundeCore.length+' Lage(n) systematisch ab, zum Beispiel: '+e.fundeCore[0].schnitt+' | '+e.fundeCore[0].ergebnis+'.'):'Ich habe auch bei mir keine Lage gefunden, in der ich nachweislich systematisch danebenliege.');
  var sig=e.werHatteRecht.filter(function(w){ return w.besser!=='kein Unterschied nachweisbar'; });
  z.push(sig.length?('Wenn wir uns widersprechen, hatte in '+sig.length+' Gruppe(n) einer nachweislich recht: '+sig.map(function(w){ return w.ergebnis+' (Quartil '+w.quartilWiderspruch+'): '+w.besser; }).join('; ')+'.'):'Wenn wir uns widersprechen, kann ich nicht nachweisen, wer oefter recht hat.');
  z.push(e.mitZahlenmerkmalen?'Zahlenmerkmale waren dabei.':'Ohne Zahlenmerkmale der Spiele (nur Bereich, Zeit und Wahrscheinlichkeitsstufen) ist der Suchraum eng.');
  return z.join(' ');
}
/* Ondo 7.12.: "Es reicht nicht, dass er sagt, es gibt nichts weiteres, und stehen bleibt." Aus der Uneinigkeit macht der Core Auftraege fuer die Quellensuche
   (Format wie Luecken-Suche Stufe 3 -> wissen_holen.anfrage). Reihenfolge: bestaetigte Funde (Markt, Core), Gruppen, in denen der Markt nachweislich recht hatte,
   die auffaelligsten noch nicht bestaetigten Lagen (Verdacht). Gibt es nichts davon, bleibt IMMER ein Gesamtauftrag: Welche Information kennt der Markt, die mir fehlt? */
function auftraege(e){
  var a=[];
  if(!e || !e.ausreichend){ return [{ schnitt:'Gesamt', wert:'alle Spiele', klasse:'alle', abweichung:0, richtung:'Der Markt prognostiziert nachweislich besser als der Core, dem Core fehlt Information', spiele:0, spur:'gesamt' }]; }
  function neu(f, spur, richtung){ return { schnitt:f.schnitt, wert:f.ergebnis, klasse:f.ergebnis, abweichung:f.abweichungProzentpunkte/100, richtung:richtung+(f.dimension?'':''), spiele:f.n, spur:spur }; }
  e.fundeMarkt.forEach(function(f){ a.push(neu(f,'markt-fund','Der Markt liegt hier systematisch daneben; der Core koennte hier etwas wissen, was der Markt nicht einpreist')); });
  e.fundeCore.forEach(function(f){ a.push(neu(f,'core-fund','Der Core liegt hier systematisch daneben; ihm fehlt Information')); });
  e.werHatteRecht.filter(function(w){ return w.besser==='Markt'; }).forEach(function(w){ a.push({ schnitt:'Widerspruch Core gegen Markt', wert:'Quartil '+w.quartilWiderspruch, klasse:w.ergebnis, abweichung:0, richtung:'Wenn Core und Markt sich widersprechen, hat der Markt recht: er kennt etwas, was dem Core fehlt', spiele:w.n||0, spur:'markt-recht' }); });
  e.auffaelligsteCore.slice(0,3).forEach(function(f){ a.push(neu(f,'verdacht-core','Verdacht (nicht bestaetigt): der Core liegt hier eher daneben')); });
  e.auffaelligsteMarkt.slice(0,3).forEach(function(f){ a.push(neu(f,'verdacht-markt','Verdacht (nicht bestaetigt): der Markt liegt hier eher daneben')); });
  if(!a.length) a.push({ schnitt:'Gesamt', wert:'alle Spiele', klasse:'alle', abweichung:0, richtung:'Kein einzelner Schnitt bestaetigt, aber der Markt ist im Mittel besser als der Core: dem Core fehlt Information, die nicht an einem einzelnen Schnitt haengt', spiele:e.spiele, spur:'gesamt' });
  return a.slice(0,8);
}
module.exports={ analysieren:analysieren, text:text, auftraege:auftraege };
