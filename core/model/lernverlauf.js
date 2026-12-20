/* ===================================================================================
   ONDO CORE - Lernverlauf ueber die Historie (Ondo 16.12.2026: "Core soll sich auf einen vergangenen Zeitpunkt versetzen, nur das bis dahin
   Bekannte verwenden, Prognosen erstellen, die Ergebnisse erfahren, Fehler analysieren und daraus lernen; den Kreislauf wiederholen und messen,
   ob und wie stark er sich verbessert").
   Je Zyklus (Stichtag des Zyklus = ein 1. Juli, dann die folgenden zwoelf Monate als "Zukunft"):
     1. Nur Spiele VOR dem Zyklus-Stichtag sind bekannt (Sperre wirft einen Fehler, wenn je ein spaeteres Spiel hereinrutscht).
     2. Vier Staende tippen die zwoelf Monate, ohne sie zu kennen:
        roh        = das alte Modell ohne jedes Lernen (Poisson-Staerken, Gewichte 1/0/0)
        kalibriert = dasselbe Modell mit gelernter Kalibrierung, aber ohne Merkmalsgruppen
        alt        = bisherige Regel: Gruppen werden auf EINER Pruefsaison gewaehlt (Einzelaufteilung)
        neu        = verbesserte Regel: Pruefung ueber drei Zeitfenster, Champion/Challenger, Champion wird von Zyklus zu Zyklus weitergegeben
     3. Aus den Fehlern der letzten zwoelf Monate vor dem Stichtag bildet der Core selbst Hypothesen (hypothesen.js), prueft sie ueber Zeitfenster
        und sie werden danach an den ZWOELF FOLGEMONATEN bestaetigt, die beim Bilden und Pruefen unbekannt waren (Trennung Bilden / Auswahl / Bestaetigung).
        Das Hypothesen-Register wird von Zyklus zu Zyklus weitergegeben: schon geprueftes wird nicht wiederholt, jede Hypothese zaehlt in der Huerde.
   Gemessen wird nur, was nach dem Stichtag des Zyklus liegt. Kein Gewinn wird behauptet, den diese Messung nicht zeigt.
   Buchmacherquoten gibt es fuer die Vergangenheit unter den erlaubten Quellen nicht (siehe markt_kombi.js fuer die Spiele ab dem Stichtag).
   Aufruf: node core/model/lernverlauf.js [--ab 2017] [--bis 2025] [--ohne-hypothesen]   (rechnet lange; schreibt generated/lernverlauf.json)
   =================================================================================== */
var fs=require('fs'), path=require('path');
var LA=require('./lagen.js'), LL=require('./lagen_lauf.js'), FA=require('./fehleranalyse.js'), HY=require('./hypothesen.js'), HL=require('./hypothesen_lauf.js'), EX=require('./experimente.js'), ERK=require('./erkenntnisse.js');
var FM=LA.FACHMODUL;

function jahrPlus(datum, n){ return (Number(datum.slice(0,4))+n)+datum.slice(4); }
function runden(x,n){ var f=Math.pow(10,n===undefined?4:n); return Math.round(x*f)/f; }
function mittel(a){ var s=0; a.forEach(function(x){ s+=x; }); return a.length?s/a.length:0; }
function wahrsch(lernstand, z){ return LA.vorhersage(lernstand, z.x); }
/* Brier-Wert (mittlere quadratische Abweichung ueber alle Ausgaenge) und Kalibrierfehler (ECE, zehn Gruppen, alle Ausgaenge gemeinsam) */
function kalibrierung(lernstand, zeilen){
  var K=((lernstand.gewichte||[]).length)||3, bins=[]; for(var b=0;b<10;b++) bins.push({ n:0, p:0, t:0 });
  var brier=0;
  zeilen.forEach(function(z){
    var p=wahrsch(lernstand, z);
    for(var k=0;k<p.length;k++){ var t=z.y===k?1:0; brier+=Math.pow(p[k]-t,2); var i=Math.min(9, Math.floor(p[k]*10)); bins[i].n++; bins[i].p+=p[k]; bins[i].t+=t; }
  });
  var tot=0, ece=0; bins.forEach(function(b){ tot+=b.n; }); bins.forEach(function(b){ if(b.n) ece+=(b.n/tot)*Math.abs(b.p/b.n-b.t/b.n); });
  return { brier:runden(brier/zeilen.length,4), ece:runden(ece,4) };
}
/* Kopie der Zeilen mit Rollen passend zum Zyklus: lernen = bis ein Jahr vor dem Stichtag, pruefen = das letzte Jahr davor */
function mitRollen(pool, stichtag){
  var grenze=jahrPlus(stichtag,-1);
  return pool.map(function(z){ return Object.assign({}, z, { r:Object.assign({}, z.r, { rolle:z.r.datum<grenze?'lernen':'pruefen' }) }); });
}

/* Datensuche. pruefenA = bekannte Sicht (dort entstehen die Luecken), pruefenV/lernenV/rpV/poolV/zukunftV = Archiv-Sicht derselben Spiele in derselben Reihenfolge. */
function quellenSuchen(zustand, archiv, gruppen, erworben, M0, ME, trE, training, basis, lernenA, pruefenA, pruefenV, rp, pool, zukunft, luecken, mVor, sp, stichtag, FMx){
  var folgen=LL.folgenBauen(rp, stichtag);
  var PB=require('./pruefbuch.js'), QA=require('./quellenarchiv.js'), out={ verfuegbar:[], luecken:0, lueckenSpiele:0, kandidaten:[], geprueft:[], aufgenommen:[] };
  var offen=Object.keys(archiv).filter(function(g){ return gruppen.indexOf(g)>=0 && erworben.indexOf(g)<0; });
  offen.forEach(function(g){ var n=QA.verfuegbar(g, pruefenV, M0); out.verfuegbar.push({ gruppe:g, quelle:archiv[g].quelle, spieleMitWert:n, verfuegbar:n>=QA.MIN_SPIELE }); });
  var verf=out.verfuegbar.filter(function(x){ return x.verfuegbar; });
  /* Luecken = die auffaelligen, unbestaetigten Lagen der Fehleranalyse (dieselben, aus denen Hypothesen entstehen) */
  var dims=FA.dimsBauen(pruefenA.map(function(z){ return { z:z }; }), 5, FMx), zellen=(luecken&&luecken.auffaelligsteNichtBestaetigt)||[], drin={};
  out.luecken=zellen.length;
  zellen.forEach(function(c){ var d=dims.filter(function(x){ return x.name===c.dimension; })[0]; if(!d) return; pruefenA.forEach(function(z,i){ if(d.f({ z:z })===c.schnitt) drin[i]=1; }); });
  var lz=pruefenA.filter(function(z,i){ return drin[i]; }), lzV=pruefenV.filter(function(z,i){ return drin[i]; }); out.lueckenSpiele=lz.length;
  if(!lz.length || !verf.length) return out;
  /* Suche: welche verfuegbare Quelle verkleinert den Fehler genau in den Luecken? (gelernt nur auf Spielen vor dem Pruefjahr) */
  var spA=LL.teile(lernenA), v0=mittel(LA.verlusteAuf(mVor, lz));
  verf.forEach(function(x){ var m=LA.trainieren(spA.training, spA.stopp, basis.concat([x.gruppe]), trE), v=mittel(LA.verlusteAuf(m, lzV)); x.lueckeVorher=runden(v0,5); x.lueckeNachher=runden(v,5); x.schliesst=runden(v0-v,5); });
  var kand=verf.filter(function(x){ return x.schliesst>0; }).sort(function(a,b){ return b.schliesst-a.schliesst; });
  out.kandidaten=kand.map(function(x){ return { gruppe:x.gruppe, schliesst:x.schliesst }; });
  if(!kand.length) return out;
  /* Pruefen ueber Zeitfenster als Versuch im Pruefbuch der Simulation */
  var fp=PB.fingerabdruck(pool, LA.namenVon(basis.filter(function(g){ return ME[g]; }), ME).concat(LA.namenVon(kand.map(function(x){ return x.gruppe; }), ME).slice(3))), an=PB.anmelden(zustand.buch, 'quellensuche', fp, LL.modellversion(), kand.length);
  if(an.wiederholung) return out;
  var h=an.huerde, nTests=0;
  kand.forEach(function(x){
    nTests++; var r=LL.pruefeKandidat(folgen, basis, x.gruppe, trE, h), g={ gruppe:x.gruppe, z:r.z, huerde:h, stabil:r.stabil, besteht:r.besteHuerde };
    if(r.besteHuerde){
      var a=LA.trainieren(sp.training, sp.stopp, basis, trE), b=LA.trainieren(sp.training, sp.stopp, basis.concat([x.gruppe]), trE);
      var v=LA.vergleich(zukunft, LA.verlusteAuf(a, zukunft), LA.verlusteAuf(b, zukunft)), z=v.standardfehler>0?v.differenz/v.standardfehler:0;
      var k=(zustand.nBestaetigung||0)+1; zustand.nBestaetigung=k; var zk=LL.zFuer(ERK.alphaBestaetigung(k)), ok=z>=zk && v.differenz>0;
      g.bestaetigung={ nr:k, spiele:v.n, vorsprung:runden(v.differenz,5), z:runden(z,2), huerde:runden(zk,2), bestaetigt:ok };
      if(ok){ (zustand.erkenntnisse=zustand.erkenntnisse||[]).push({ art:'quelle', gruppe:x.gruppe, def:{ id:'quelle:'+x.gruppe, name:x.gruppe, art:'quelle', quelle:archiv[x.gruppe].quelle }, angenommen:stichtag, pruefung:{ z:r.z, huerde:h }, bestaetigung:g.bestaetigung, letzterBeleg:{ stichtag:stichtag, art:'Bestaetigung', z:g.bestaetigung.z, vorsprung:g.bestaetigung.vorsprung } }); out.aufgenommen.push(x.gruppe); }
    }
    out.geprueft.push(g);
  });
  PB.eintragen(zustand.buch, an, 'quellensuche', fp, LL.modellversion(), stichtag, { aufgenommen:out.aufgenommen.slice(), testsTatsaechlich:nTests });
  return out;
}

/* Ein Zyklus. zeilen: alle freien Faelle (nie versiegelte). zustand: { champion, register, erkenntnisse, nBestaetigung } wird fortgeschrieben.
   Kreislauf je Zyklus (Ondo 18.12.2026): gespeicherte Erkenntnisse anwenden -> tippen -> Wirkung jeder Erkenntnis kontrollieren -> aus den Fehlern
   neue Hypothesen bilden -> ueber Zeitfenster pruefen -> bestandene an den Folgemonaten bestaetigen (Mehrfachtest-Korrektur) -> speichern. */
function zyklus(zeilen, stichtag, opt, zustand, uhr){
  var t0=uhr(), ende=jahrPlus(stichtag,1), FMx=opt.fachmodul||FM, gruppen=opt.gruppen||FMx.gruppen, PB=require('./pruefbuch.js');
  gruppen=gruppen.filter(function(g){ return !require('./quellenarchiv.js').NICHT_VORAB[g]; });   /* nur Informationen, die vor dem Spiel bekannt waren */
  /* Zeitpunkt-Treue (Ondo 18.12.2026): auch die Einstellungen des Grundmodells waehlt der Core nur mit Spielen VOR dem Zyklus-Stichtag */
  var grund=null; if(opt.zeilenFuer){ var zf=opt.zeilenFuer(stichtag); zeilen=zf.zeilen; grund=zf.wahl; }
  zustand.buch=zustand.buch||PB.leer();   /* Pruefbuch der Simulation: beginnt im ersten Zyklus leer, waechst mit jedem Versuch */
  var training=Object.assign({}, opt.training||LL.TRAINING, opt.cache?{ cache:opt.cache, modellstand:LL.MODELLSTAND }:{});
  var erk=(zustand.erkenntnisse||[]).filter(function(e){ return !e.verworfen; }), defs=erk.filter(function(e){ return e.art!=='quelle'; }).map(function(e){ return e.def; });
  /* Historische Datensuche: Gruppen aus fremden Quellen kennt der simulierte Core erst, wenn er sie selbst gefunden und bestaetigt hat (quellenarchiv.js) */
  var QA=require('./quellenarchiv.js'), archiv=opt.archiv===false?{}:(opt.archiv||QA.ARCHIV), erworben=erk.filter(function(e){ return e.art==='quelle'; }).map(function(e){ return e.gruppe; });
  var basisKand=gruppen.filter(function(g){ return !archiv[g]; });
  var M0=(opt.fachmodul&&opt.fachmodul.merkmale)?opt.fachmodul.merkmale:LA.MERKMALE, ME=ERK.merkmale(M0, defs), trE=Object.assign({ merkmale:ME }, training);
  /* Zeitpunkt-Treue im Datenfluss: (1) Spalten, die vor dem Spiel nicht bekannt waren (Wetter des Spieltags, Aufstellung), werden ENTFERNT.
     (2) Was der Core in diesem Zyklus "kennt" (bekannte Sicht), sind nur die Basisgruppen und die selbst gefundenen Quellen. Fehleranalyse, Lage-Schnitte,
     Hypothesen, Erkenntnisse und die neue Merkmalswahl sehen nur diese Spalten. Die Archiv-Sicht (alle erlaubten Spalten) benutzt nur die Datensuche
     und die alte Vergleichsregel. */
  var rohVoll=QA.ohneNichtVorab(zeilen.filter(function(z){ return z.r.datum<ende; }), M0);
  var bekannteSpalten=LA.namenVon(basisKand.concat(erworben.filter(function(g){ return basisKand.indexOf(g)<0; })), M0);
  var alleM=ERK.markieren(QA.beschneiden(rohVoll, bekannteSpalten), defs, FMx), vollM=ERK.markieren(rohVoll, defs, FMx);
  var pool=alleM.filter(function(z){ return z.r.datum<stichtag; }), zukunft=alleM.filter(function(z){ return z.r.datum>=stichtag && z.r.datum<ende; });
  var poolV=vollM.filter(function(z){ return z.r.datum<stichtag; }), zukunftV=vollM.filter(function(z){ return z.r.datum>=stichtag && z.r.datum<ende; });
  LL.sperre([pool, poolV], stichtag);
  if(pool.length<1000 || zukunft.length<300) return null;
  var rp=mitRollen(pool, stichtag), lernenA=rp.filter(function(z){ return z.r.rolle==='lernen'; }), pruefenA=rp.filter(function(z){ return z.r.rolle==='pruefen'; });
  var sp=LL.teile(pool), ohneHyp=!!opt.ohneHypothesen, eNamen=defs.map(function(d){ return d.name; });
  var rpV=mitRollen(poolV, stichtag), lernenV=rpV.filter(function(z){ return z.r.rolle==='lernen'; }), pruefenV=rpV.filter(function(z){ return z.r.rolle==='pruefen'; }), spV=LL.teile(poolV);
  var l0=FMx.startLernstand(), kal=LA.trainieren(sp.training, sp.stopp, [], training);
  var alt=LL.waehle('alle', lernenV, pruefenV, gruppen, training, null, null, stichtag);   /* alte Regel: alle erlaubten Gruppen vorgegeben (Archiv-Sicht) */
  var folgen=LL.folgenBauen(rp, stichtag);
  /* Merkmalswahl der neuen Regel als Versuch im Pruefbuch der Simulation (Stand = Spiele und Werte vor dem Stichtag + Modellversion) */
  var fpW=PB.fingerabdruck(pool, LA.namenVon(basisKand, M0)), anW=PB.anmelden(zustand.buch, 'merkmalswahl', fpW, LL.modellversion(), opt.ideen||LL.anzahlIdeen(__dirname));
  LL.setzeHuerde(anW.neu?anW.huerde:anW.versuch.huerde); LL.setzeTestgrenze(anW.neu?anW.tests:anW.versuch.tests);
  var neuR=LL.waehle('alle', lernenA, pruefenA, basisKand, training, folgen, zustand.champion, stichtag);
  var testsW=LL.testStand(); LL.setzeHuerde(null); LL.setzeTestgrenze(null);
  PB.eintragen(zustand.buch, anW, 'merkmalswahl', fpW, LL.modellversion(), stichtag, { gewaehlt:neuR.gewaehlt.slice(), testsTatsaechlich:testsW.gezaehlt, testsAusgelassen:testsW.ausgelassen });
  /* 20.12.2026: in fruehen Zyklen (weniger als zwei Jahresfolgen, z. B. 2012) waehlt lagen_lauf.waehle ohne Champion-Regel; dann bleibt der bisherige Champion */
  zustand.champion=neuR.champion?neuR.champion.champion:zustand.champion;
  var mAlt=LA.trainieren(spV.training, spV.stopp, alt.gewaehlt, training), mNeuOhne=LA.trainieren(sp.training, sp.stopp, neuR.gewaehlt, training);
  var gNeu=neuR.gewaehlt.concat(erworben.filter(function(g){ return neuR.gewaehlt.indexOf(g)<0; })).concat(eNamen);
  var mNeu=gNeu.length>neuR.gewaehlt.length?LA.trainieren(sp.training, sp.stopp, gNeu, trE):mNeuOhne;
  var staende={ roh:l0, kalibriert:kal, alt:mAlt, neu:mNeu, neuOhneErkenntnisse:mNeuOhne }, verluste={}, kal2={};
  /* die alte Regel wurde auf der Archiv-Sicht trainiert (alle erlaubten Spalten) und wird auf denselben Spielen in derselben Sicht gemessen; Reihenfolge der Spiele ist in beiden Sichten gleich */
  Object.keys(staende).forEach(function(k){ var zk=k==='alt'?zukunftV:zukunft; verluste[k]=LA.verlusteAuf(staende[k], zk); kal2[k]=kalibrierung(staende[k], zk); });
  function vgl(a,b){ var v=LA.vergleich(zukunft, verluste[a], verluste[b]); return { vorsprung:runden(v.differenz,5), standardfehler:runden(v.standardfehler,5), z:runden(v.standardfehler>0?v.differenz/v.standardfehler:0,2) }; }
  var rec={ stichtag:stichtag, bis:ende, spieleBekannt:pool.length, spieleZukunft:zukunft.length, grundmodell:grund, huerdeWahl:anW.neu?anW.huerde:anW.versuch.huerde, pruefbuchVersuche:zustand.buch.versuche.length,
    verlust:{ roh:runden(mittel(verluste.roh)), kalibriert:runden(mittel(verluste.kalibriert)), alt:runden(mittel(verluste.alt)), neu:runden(mittel(verluste.neu)), neuOhneErkenntnisse:runden(mittel(verluste.neuOhneErkenntnisse)) },
    kalibrierung:kal2,
    gewaehlt:{ alt:alt.gewaehlt.slice(), neu:neuR.gewaehlt.slice(), champion:neuR.champion?neuR.champion.aktion:'ohne Champion-Regel (weniger als zwei Jahresfolgen)', erkenntnisseAngewandt:erk.map(function(e){ return e.def.id; }) },
    vergleiche:{ neuGegenRoh:vgl('roh','neu'), neuGegenKalibriert:vgl('kalibriert','neu'), neuGegenAlt:vgl('alt','neu'), altGegenKalibriert:vgl('kalibriert','alt'), kalibriertGegenRoh:vgl('roh','kalibriert'), erkenntnisseBeitrag:vgl('neuOhneErkenntnisse','neu') } };
  /* Wirkung jeder angewandten Erkenntnis an den nie gesehenen zwoelf Monaten: mit allen gegen ohne diese eine */
  rec.wirkungErkenntnisse=erk.map(function(e){
    var ohneE=gNeu.filter(function(n){ return n!==(e.art==='quelle'?e.gruppe:e.def.name); }), mO=LA.trainieren(sp.training, sp.stopp, ohneE, trE);
    var v=LA.vergleich(zukunft, LA.verlusteAuf(mO, zukunft), verluste.neu), z=v.standardfehler>0?v.differenz/v.standardfehler:0, schaden=z<=ERK.Z_SCHADEN;
    e.kontrollen=(e.kontrollen||[]).concat([{ stichtag:stichtag, vorsprung:runden(v.differenz,5), z:runden(z,2) }]);
    e.letzterBeleg={ stichtag:stichtag, art:'Wirkungskontrolle', z:runden(z,2), vorsprung:runden(v.differenz,5) };
    if(schaden){ e.verworfen=stichtag; }
    return { erkenntnis:e.def.id, vorsprung:runden(v.differenz,5), z:runden(z,2), entscheidung:schaden?'verworfen (schadet einseitig signifikant)':'bleibt' };
  });
  /* Hypothesen aus den eigenen Fehlern: gebildet an den zwoelf Monaten vor dem Stichtag, geprueft ueber Zeitfenster davor, bestaetigt an den zwoelf Monaten danach */
  if(!ohneHyp){
    var basis=gNeu.slice(), spA=LL.teile(lernenA), mVor=LA.trainieren(spA.training, spA.stopp, basis, trE), luecken=FA.analysieren(pruefenA, mVor, { fachmodul:FMx });
    var ctx={ zeilen:rp, basis:basis, stichtag:stichtag, merkmale:ME, buch:zustand.buch };
    rec.lernstrategie=HY.lernstrategie(zustand.register);   /* Gewichte je Art der Lage aus allen frueheren Versuchen: bestimmt die Reihenfolge */
    var h=HL.lauf(ctx, luecken, zustand.register, stichtag, training);
    zustand.register=EX.ergaenzen(zustand.register, h.eintraege, stichtag).register;
    var dims=FA.dimsBauen(pruefenA.map(function(z){ return { z:z }; }), 5, FMx);
    rec.hypothesen=h.ergebnisse.map(function(e){
      var o={ hypothese:e.h.id, grund:e.grund||null, zBeobachtet:e.h.zBeobachtet };
      if(!e.r) return o;
      o.z=e.r.z; o.huerde=e.r.huerde; o.stabil=e.r.stabil; o.entscheidung=e.eintrag.entscheidung;
      var mitP=HY.markieren(pool, e.h, dims), mitZ=HY.markieren(zukunft, e.h, dims);
      if(!mitP || !mitZ) return o;
      var M2=Object.assign({}, ME); M2[e.h.name]=[e.h.name];
      var o2=Object.assign({}, training, { merkmale:M2 }), spp=LL.teile(mitP);
      var a=LA.trainieren(spp.training, spp.stopp, basis, o2), b=LA.trainieren(spp.training, spp.stopp, basis.concat([e.h.name]), o2);
      var v=LA.vergleich(mitZ, LA.verlusteAuf(a, mitZ), LA.verlusteAuf(b, mitZ)), z=v.standardfehler>0?v.differenz/v.standardfehler:0;
      if(e.r.besteHuerde){
        /* Bestaetigung (entscheidend): nur fuer bestandene Hypothesen, laufend nummeriert, Alpha 0,05/(k(k+1)) einseitig */
        var k=(zustand.nBestaetigung||0)+1; zustand.nBestaetigung=k;
        var zk=LL.zFuer(ERK.alphaBestaetigung(k)), ok=z>=zk && v.differenz>0;
        o.bestaetigung={ nr:k, spiele:v.n, vorsprung:runden(v.differenz,5), z:runden(z,2), huerde:runden(zk,2), bestaetigt:ok };
        if(ok){ var def=ERK.definition(e.h, dims); if(def){ (zustand.erkenntnisse=zustand.erkenntnisse||[]).push({ def:def, angenommen:stichtag, pruefung:{ z:e.r.z, huerde:e.r.huerde }, bestaetigung:o.bestaetigung, letzterBeleg:{ stichtag:stichtag, art:'Bestaetigung', z:o.bestaetigung.z, vorsprung:o.bestaetigung.vorsprung } }); o.gespeichert=true; } }
      } else {
        /* nur Beobachtung (keine Entscheidung): wie haette sich die abgelehnte Hypothese an den Folgemonaten gezeigt */
        o.beobachtungFolgemonate={ spiele:v.n, vorsprung:runden(v.differenz,5), z:runden(z,2), nominalUeber1645:z>=1.645 && v.differenz>0 };
      }
      return o;
    });
  }
  /* Historische Datensuche: Luecken der Fehleranalyse -> verfuegbare Quellen des Archivs -> pruefen -> bestaetigen -> aufnehmen */
  if(!ohneHyp && Object.keys(archiv).length) rec.quellensuche=quellenSuchen(zustand, archiv, gruppen, erworben, M0, ME, trE, training, gNeu, lernenV, pruefenA, pruefenV, rpV, poolV, zukunftV, luecken, mVor, spV, stichtag, FMx);
  rec.rechenzeitSekunden=Math.round((uhr()-t0)/1000);
  rec._verluste=verluste; rec._zukunft=zukunft;
  return rec;
}

/* Alle Zyklen. stichtage: ['2016-07-01', ...]. opt: { gruppen, training, fachmodul, ohneHypothesen }. uhr: Funktion, die Millisekunden liefert. */
function verlauf(zeilen, stichtage, opt, uhr){
  opt=opt||{}; uhr=uhr||Date.now;
  var zustand={ champion:null, register:null, erkenntnisse:[], nBestaetigung:0 }, zyk=[], fortgesetzt=0, abgebrochen=null, t0=uhr();
  /* Zwischenstand je Zyklus (opt.stand: { laden(), speichern(obj) }, Schluessel opt.standSchluessel = Code + Daten + Einstellungen):
     ein abgebrochener Lauf setzt nach dem letzten fertigen Zyklus fort, statt alles neu zu rechnen. Nur bei GENAU gleichem Schluessel. */
  var st=opt.stand&&opt.stand.laden(), passt=!!(st && st.schluessel===opt.standSchluessel && st.zyklen), gesichert=[];
  for(var si=0; si<stichtage.length; si++){
    var s=stichtage[si], alt=passt && st.zyklen[si] && st.zyklen[si].stichtag===s ? st.zyklen[si] : null;
    if(alt){ if(alt.rec) zyk.push(alt.rec); zustand=JSON.parse(JSON.stringify(alt.zustandNach)); gesichert.push(alt); fortgesetzt++; continue; }
    passt=false;
    if(opt.minuten && gesichert.length>fortgesetzt && (uhr()-t0)/60000>opt.minuten){ abgebrochen={ beiStichtag:s, grund:'Zeitgrenze '+opt.minuten+' min erreicht; Zwischenstand gesichert' }; break; }
    var z=zyklus(zeilen, s, opt, zustand, uhr), zk=z?kompakt(z):null;
    if(zk) zyk.push(zk);
    gesichert.push({ stichtag:s, rec:zk, zustandNach:JSON.parse(JSON.stringify(zustand)) });
    if(opt.stand) opt.stand.speichern({ schluessel:opt.standSchluessel, zyklen:gesichert });
  }
  /* Gesamtvergleich: alle Zukunftsmonate aller Zyklen hintereinander, gepaart, Standardfehler nach Spieltag */
  var alle=[], v={ roh:[], kalibriert:[], alt:[], neu:[], neuOhneErkenntnisse:[] };
  zyk.forEach(function(z){ z._zukunft.forEach(function(r){ alle.push(r); }); Object.keys(v).forEach(function(k){ z._verluste[k].forEach(function(x){ v[k].push(x); }); }); });
  function gesamt(a,b){ if(!alle.length) return null; var r=LA.vergleich(alle, v[a], v[b]); return { vorsprung:runden(r.differenz,5), standardfehler:runden(r.standardfehler,5), z:runden(r.standardfehler>0?r.differenz/r.standardfehler:0,2), spiele:r.n }; }
  var folge=zyk.map(function(z){ return z.vergleiche.neuGegenKalibriert.vorsprung; });
  var steigung=null; if(folge.length>=3){ var n=folge.length, mx=(n-1)/2, my=mittel(folge), sxy=0, sxx=0; folge.forEach(function(y,i){ sxy+=(i-mx)*(y-my); sxx+=(i-mx)*(i-mx); }); steigung=runden(sxy/sxx,5); }
  var hyp=[]; zyk.forEach(function(z){ (z.hypothesen||[]).forEach(function(h){ hyp.push(h); }); });
  var geprueft=hyp.filter(function(h){ return h.entscheidung; }), angenommen=geprueft.filter(function(h){ return h.entscheidung==='angenommen'; });
  var bestaetigt=hyp.filter(function(h){ return h.bestaetigung && h.bestaetigung.bestaetigt; });
  /* Beobachtungen abgelehnter Hypothesen an den Folgemonaten: wie viele kaemen ueber 1,645, und wie viele nach Bonferroni ueber alle Beobachtungen */
  var beob=hyp.filter(function(h){ return h.beobachtungFolgemonate; }), zBonf=beob.length?LL.zFuer(0.05/beob.length):null;
  var out={ schema:1, zyklen:zyk.map(function(z){ var c=Object.assign({}, z); delete c._verluste; delete c._zukunft; return c; }),
    gesamt:{ zyklen:zyk.length, spiele:alle.length,
      neuGegenRoh:gesamt('roh','neu'), neuGegenKalibriert:gesamt('kalibriert','neu'), neuGegenAlt:gesamt('alt','neu'), altGegenKalibriert:gesamt('kalibriert','alt'), kalibriertGegenRoh:gesamt('roh','kalibriert'), erkenntnisseBeitrag:gesamt('neuOhneErkenntnisse','neu'),
      steigungVorsprungJeZyklus:steigung, rechenzeitSekunden:zyk.reduce(function(s,z){ return s+z.rechenzeitSekunden; },0) },
    hypothesen:{ gebildet:hyp.length, geprueft:geprueft.length, besteht:angenommen.length, bestaetigungen:zustand.nBestaetigung, bestaetigtAnFolgemonaten:bestaetigt.length,
      beobachtungenAbgelehnter:beob.length, davonNominalUeber1645:beob.filter(function(h){ return h.beobachtungFolgemonate.nominalUeber1645; }).length,
      davonUeberBonferroni:zBonf===null?0:beob.filter(function(h){ return h.beobachtungFolgemonate.z>=zBonf; }).length, bonferroniHuerde:zBonf===null?null:runden(zBonf,2),
      registerEintraege:zustand.register?zustand.register.eintraege.length:0 },
    erkenntnisse:(zustand.erkenntnisse||[]).map(function(e){ return { art:e.art||'lage', gruppe:e.gruppe||null, def:e.def, angenommen:e.angenommen, pruefung:e.pruefung, bestaetigung:e.bestaetigung, kontrollen:e.kontrollen||[], letzterBeleg:e.letzterBeleg||null, verworfen:e.verworfen||null }; }),
    quellensuche:zyk.map(function(z){ var q=z.quellensuche; return q?{ stichtag:z.stichtag, verfuegbar:q.verfuegbar.filter(function(x){ return x.verfuegbar; }).map(function(x){ return x.gruppe; }), luecken:q.luecken, kandidaten:q.kandidaten.map(function(x){ return x.gruppe; }), geprueft:q.geprueft.length, aufgenommen:q.aufgenommen }:{ stichtag:z.stichtag }; }),
    pruefbuchSimulation:{ versuche:zustand.buch?zustand.buch.versuche.length:0, verbraucht:zustand.buch?Math.round(require('./pruefbuch.js').verbraucht(zustand.buch)*1e7)/1e7:0, huerden:zustand.buch?zustand.buch.versuche.map(function(v){ return v.art+' '+v.am+': '+v.huerde; }):[] },
    zwischenspeicher:opt.cache?opt.cache.stand():null, fortgesetztZyklen:fortgesetzt, abgebrochen:abgebrochen };
  return out;
}
/* Zyklus-Ergebnis ohne grosse Zeilen: fuer den Gesamtvergleich reichen Liga, Datum und die Verluste */
function kompakt(r){ var c=Object.assign({}, r); c._zukunft=(r._zukunft||[]).map(function(z){ return { r:{ liga:z.r.liga, datum:z.r.datum } }; }); return c; }
/* Codestand: Pruefsumme aller Programmdateien des Core. Ein Lernverlauf mit anderem Codestand wird nicht uebernommen (erkenntnisse_uebergabe.js). */
function codestand(){
  var h=2166136261, add=function(t){ for(var i=0;i<t.length;i++){ h^=t.charCodeAt(i); h=Math.imul(h,16777619)>>>0; } };
  [__dirname, path.join(__dirname,'..','data')].forEach(function(d){ fs.readdirSync(d).filter(function(f){ return /\.js$/.test(f); }).sort().forEach(function(f){ add(f); add(fs.readFileSync(path.join(d,f),'utf8')); }); });
  return ('0000000'+h.toString(16)).slice(-8);
}
function stichtageVon(ab, bis){ var a=[]; for(var j=ab;j<=bis;j++) a.push(j+'-07-01'); return a; }
function text(o){
  var g=o.gesamt, t=[];
  if(!g.zyklen) return 'Kein Zyklus gerechnet.';
  function s(k){ var x=g[k]; return x?(x.vorsprung>=0?'+':'')+x.vorsprung+' (Standardfehler '+x.standardfehler+', z '+x.z+')':'-'; }
  t.push(g.zyklen+' Zyklen, '+g.spiele+' Spiele, jeweils zwoelf Monate nach dem Stichtag des Zyklus getippt, ohne sie zu kennen. Zahlen sind Verlust je Spiel (kleiner ist besser); Vorsprung positiv = der zweite Stand ist besser.');
  t.push('Neuer Core gegen das rohe alte Modell: '+s('neuGegenRoh')+'. Neuer Core gegen dasselbe Modell nur kalibriert: '+s('neuGegenKalibriert')+'. Neue Regel gegen alte Regel: '+s('neuGegenAlt')+'.');
  var H=o.hypothesen;
  t.push('Hypothesen aus eigenen Fehlern: '+H.gebildet+' gebildet, '+H.besteht+' bestanden die Pruefung ueber drei Zeitfenster, '+H.bestaetigtAnFolgemonaten+' davon an den Folgemonaten bestaetigt (mit Mehrfachtest-Korrektur) und gespeichert.');
  if(H.beobachtungenAbgelehnter) t.push('Abgelehnte Hypothesen, nur beobachtet: '+H.davonNominalUeber1645+' von '+H.beobachtungenAbgelehnter+' lagen an den Folgemonaten nominal ueber z 1,645, nach Bonferroni (z '+H.bonferroniHuerde+') '+H.davonUeberBonferroni+'.');
  var qs=(o.quellensuche||[]).filter(function(q){ return q.aufgenommen && q.aufgenommen.length; });
  t.push('Historische Datensuche: '+(qs.length?qs.map(function(q){ return q.stichtag.slice(0,4)+': '+q.aufgenommen.join(', '); }).join('; '):'keine Quelle aus dem Archiv aufgenommen')+'.');
  t.push('Gespeicherte Erkenntnisse: '+(o.erkenntnisse||[]).filter(function(e){ return !e.verworfen; }).length+' aktiv, '+(o.erkenntnisse||[]).filter(function(e){ return e.verworfen; }).length+' verworfen.'+(g.erkenntnisseBeitrag?' Beitrag der Erkenntnisse: '+s('erkenntnisseBeitrag')+'.':''));
  return t.join(' ');
}
module.exports={ codestand:codestand, kompakt:kompakt, zyklus:zyklus, verlauf:verlauf, stichtageVon:stichtageVon, kalibrierung:kalibrierung, text:text, mitRollen:mitRollen };

/* Zeitpunkt-treue Zeilen je Zyklus: Unter den vorab festgelegten Einstellungen des Grundmodells (kandidaten.json) waehlt der Core fuer den Zyklus mit
   Stichtag S genau so wie lauf.js heute, aber nur mit Spielen VOR S: kleinster Log-Loss 1X2 der freien Spiele im Jahr vor S. Die Merkmale aller
   Spiele werden dann mit diesen Einstellungen gebaut (jede Vorhersage im Grundmodell entsteht ohnehin vor ihrem Spiel). */
function zeilenFuerBauen(bestand, kand, aufst, stichtagEnde){
  var L=require('./lauf.js'), FMx=require('./fachmodul.js').aktiv(), par=function(k){ return Object.assign({}, kand.fest, { lernrate:k.lernrate, saisonBehalt:k.saisonBehalt, dc:k.dc }); };
  var verlusteJe=kand.kandidaten.map(function(k){
    var d=L.durchlauf(bestand, par(k), {}), v=[];
    d.zeilen.forEach(function(z){ if(!z.zusatz && (z.rolle==='lernen'||z.rolle==='pruefen') && z.datum<stichtagEnde) v.push({ d:z.datum, l:-Math.log(Math.max(1e-12, z.p[z.e.m1x2])) }); });
    return { name:k.name, k:k, v:v };
  });
  var zeilenCache={};
  return function(S){
    var von=jahrPlus(S,-1), wahl=verlusteJe.map(function(c){ var s=0, n=0; c.v.forEach(function(x){ if(x.d>=von && x.d<S){ s+=x.l; n++; } }); return { name:c.name, logLoss:n?s/n:Infinity, spiele:n, k:c.k }; }).sort(function(a,b){ return a.logLoss-b.logLoss; });
    var w=wahl[0];
    if(!zeilenCache[w.name]) zeilenCache[w.name]=FMx.faelleBauen(bestand, par(w.k), aufst).filter(function(z){ return !z.r.zusatz && z.r.datum<stichtagEnde && (z.r.rolle==='lernen'||z.r.rolle==='pruefen'); });
    return { zeilen:zeilenCache[w.name], wahl:{ kandidat:w.name, logLossVorjahr:runden(w.logLoss,5), spiele:w.spiele, regel:'kleinster Log-Loss 1X2 im Jahr vor dem Stichtag, nur Spiele davor' } };
  };
}
module.exports.zeilenFuerBauen=zeilenFuerBauen;

if(require.main===module){
  var AL=require('./aufnahme_lauf.js'), arg=function(n,d){ var i=process.argv.indexOf(n); return i>=0?process.argv[i+1]:d; };
  var ab=Number(arg('--ab','2017')), bis=Number(arg('--bis','2025')), ctx=AL.kontextLaden();
  var frei=ctx.zeilen.filter(function(z){ return !z.r.zusatz && z.r.datum<ctx.stichtag && (z.r.rolle==='lernen'||z.r.rolle==='pruefen'); });   /* freier Bestand wie Wahl und Produktion */
  var cacheOrdner=arg('--cache',null), cache=require('./modellcache.js').neu(cacheOrdner);
  var Lx=require('./lauf.js'), bestand=Lx.bestandLaden(path.join(__dirname,'..','data','generated'), JSON.parse(fs.readFileSync(path.join(__dirname,'..','data','aliases.json'),'utf8')));
  var afx=path.join(__dirname,'..','data','generated','aufstellung.json'), aufstx=fs.existsSync(afx)?JSON.parse(fs.readFileSync(afx,'utf8')):null;
  var zeilenFuer=zeilenFuerBauen(bestand, JSON.parse(fs.readFileSync(path.join(__dirname,'kandidaten.json'),'utf8')), aufstx, ctx.stichtag);
  var cs=codestand(), PBl=require('./pruefbuch.js'), fpD=PBl.fingerabdruck(frei), ohneH=process.argv.indexOf('--ohne-hypothesen')>=0;
  var standDatei=cacheOrdner?path.join(cacheOrdner,'lernverlauf_stand.json'):null, minuten=Number(arg('--minuten','0'))||0;
  var stand=standDatei?{ laden:function(){ try{ return JSON.parse(fs.readFileSync(standDatei,'utf8')); }catch(e){ return null; } }, speichern:function(o2){ fs.mkdirSync(cacheOrdner,{ recursive:true }); fs.writeFileSync(standDatei, JSON.stringify(o2)); } }:null;
  var schluessel=[cs, fpD.n+'-'+fpD.summe, ab, bis, ohneH?'oh':'mh', LL.modellversion()].join('|'), tStart=Date.now();
  var o=verlauf(frei, stichtageVon(ab,bis), { ohneHypothesen:ohneH, cache:cache, zeilenFuer:zeilenFuer, stand:stand, standSchluessel:schluessel, minuten:minuten }, Date.now);
  o.modellversion=LL.modellversion(); o.codestand=cs; o.datenstand=fpD.n+'-'+fpD.summe; o.rechenzeitDieserLauf=Math.round((Date.now()-tStart)/1000);
  if(o.abgebrochen){ console.log('Lernverlauf unterbrochen: '+o.abgebrochen.grund+' (fertig: '+o.gesamt.zyklen+' Zyklen, davon fortgesetzt '+o.fortgesetztZyklen+'). Der naechste Lauf setzt fort.'); console.log('Zwischenspeicher: '+JSON.stringify(cache.stand())); process.exit(3); }
  /* Uebergabe an die Produktion: erkenntnisse_uebergabe.js (eigener Schritt, liest lernverlauf.json und das aktuelle Pruefbuch) */
  o.stichtagEndtest=ctx.stichtag; o.hinweis='Gerechnet nur auf freien Spielen vor dem Endtest-Stichtag; die versiegelten Spiele sind nicht beteiligt. Keine Buchmacherquoten (fuer die Vergangenheit keine erlaubte Quelle).';
  o.text=text(o);
  fs.writeFileSync(path.join(__dirname,'generated','lernverlauf.json'), JSON.stringify(o,null,1)+'\n');
  console.log(o.text);
  o.zyklen.forEach(function(z){ console.log(z.stichtag+'  roh '+z.verlust.roh+'  kal '+z.verlust.kalibriert+'  alt '+z.verlust.alt+'  neu '+z.verlust.neu+'  ('+z.rechenzeitSekunden+' s)  Grundmodell '+(z.grundmodell&&z.grundmodell.kandidat)+'  Huerde '+z.huerdeWahl+'  neu='+JSON.stringify(z.gewaehlt.neu)+'  Erkenntnisse '+z.gewaehlt.erkenntnisseAngewandt.length); });
  console.log('Zwischenspeicher: '+JSON.stringify(cache.stand())+' · Uebergabe: '+JSON.stringify(o.uebergabe));
}
