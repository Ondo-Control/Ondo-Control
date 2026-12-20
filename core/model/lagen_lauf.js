/* ===================================================================================
   ONDO CORE - Lauf "Lagen lernen" (Backlog-Punkt 94). Der Core waehlt selbst, welche
   Merkmalsgruppen helfen, und trainiert in Runden. Vorgaben stehen vorab hier und in
   versiegelt.json; dieser Lauf fuehrt sie nur aus.

   Ablauf:
     1. Zeilen mit Merkmalen bauen (nur Vergangenheit je Spiel).
     2. Sperre: lernen und pruefen duerfen kein Spiel ab dem Stichtag enthalten, sonst Abbruch.
     3. L0 = das alte Modell (K6). Ausgangswert auf den Pruefsaisons.
     4. Wahl der Gruppen, vorwaerts: Zu der bisherigen Wahl wird jede uebrige Gruppe einzeln
        probiert (jeder Versuch wird gezaehlt). Die beste kommt dazu, wenn ihr Vorsprung auf den
        Pruefsaisons mindestens HUERDE Standardfehler betraegt. Sonst ist Schluss.
     5. Bericht: Zaehler aller Versuche, Lernstand, Verlust je Runde (gekuerzt).
   Aufruf: node core/model/lagen_lauf.js [--nur-pruefen]
   Kein Netz, kein Schluessel, keine Uhr.
   =================================================================================== */
var PB=require('./pruefbuch.js');
var fs=require('fs'), path=require('path');
var L=require('./lauf.js'), LA=require('./lagen.js'), FM=require('./fachmodul.js').aktiv(), NL=require('./nichtlinear.js'), CH=require('./champion.js'), EX=require('./experimente.js');

/* Huerde: einseitiger Test, Alpha 5 % geteilt durch die Zahl ALLER geprueften Ideen in ideen.json
   (Bonferroni, strenger als Holm; jede Vorprobe zaehlt). Je mehr Ideen, desto hoeher die Huerde. */
function phi(x){ var t=1/(1+0.2316419*Math.abs(x)), d=0.3989423*Math.exp(-x*x/2),
  p=d*t*(0.3193815+t*(-0.3565638+t*(1.781478+t*(-1.821256+t*1.330274)))); return x>0?1-p:p; }
function zFuer(alpha){ var lo=0, hi=10; for(var i=0;i<60;i++){ var m=(lo+hi)/2; if(1-phi(m)>alpha) lo=m; else hi=m; } return (lo+hi)/2; }
function anzahlIdeen(ordner){
  var d=JSON.parse(fs.readFileSync(path.join(ordner,'ideen.json'),'utf8'));
  return d.ideen.reduce(function(s,i){ return s+(i.namen||[]).length; },0);
}
var HUERDE = Math.round(zFuer(0.05/anzahlIdeen(__dirname))*100)/100;
/* Huerde des laufenden Versuchs (pruefbuch.js). HUERDE = alte Huerde (5 % durch alle Ideen), nur noch fuer Altbezuege. */
var huerdeJetzt = HUERDE;
/* Fehlerbudget (Gesamtkonzept, pruefbuch.js): Jeder Versuch hat seinen Anteil alpha_j und verteilt ihn gleich auf die angemeldete Zahl Tests (Bonferroni).
   Gueltig ist das nur, wenn TATSAECHLICH hoechstens so viele Entscheidungstests laufen. Darum zaehlt der Lauf jeden Test (Schritte der Wahl, Champion-Vergleiche,
   nichtlineares Netz) und fuehrt keinen Test mehr aus, wenn die angemeldete Zahl erreicht ist. testsGrenze=Infinity nur ohne Pruefbuch (Tests der Bausteine). */
var testsGrenze = Infinity, testsGezaehlt = 0, testsAusgelassen = 0;
function testFrei(){ if(testsGezaehlt>=testsGrenze){ testsAusgelassen++; return false; } testsGezaehlt++; return true; }
function setzeTestgrenze(n){ testsGrenze=(n===undefined||n===null)?Infinity:n; testsGezaehlt=0; testsAusgelassen=0; return { grenze:testsGrenze }; }
function testStand(){ return { grenze:testsGrenze===Infinity?null:testsGrenze, gezaehlt:testsGezaehlt, ausgelassen:testsAusgelassen }; }
/* Training: gewaehlt wird die Runde mit dem kleinsten Stopp-Verlust, abgebrochen erst nach 100 Runden ohne neue Bestmarke (hoechstens 400 Runden).
   Vorher brach eine Geduld von 15 Runden ab. Der Stopp-Verlust steigt aber in den ersten Runden oft an (der Schritt waechst, die Werte pendeln),
   auch geglaettet; so blieben Lernstaende bei Runde 0 stehen: im Produktionspfad (Menge alle, staerke ohne Wirkung) und in Pruef-Fenstern des
   Messpfads (Fenster 2021/22 mit Vorsprung genau 0, deshalb "nicht in jedem Fenster positiv"). Befund 16./18.12.2026 am echten Lauf und am Lernverlauf.
   Warum 100: In den nachgemessenen echten Faellen fiel der Stopp-Verlust spaetestens zwischen Runde 25 und 50 unter den Startwert; mit Geduld 100
   lief das Fenster 2021/22 bis Runde 399 und zeigte Vorsprung 0,00076 (z 2,23) statt 0. Wo das Training frueh ausgelernt ist (Simulationen), spart die
   Geduld Rechenzeit. 400 ist eine Rechenzeitgrenze. Ein Training fuer Messpfad, Produktion und Lernverlauf: gemessen wird, was getippt wird. */
var TRAINING = { maxRunden:400, geduld:100, lernrate:1, bremse:0.0001 };
/* Modellstand: wird erhoeht, wenn sich das Rechenverfahren aendert (nicht die Daten). Er steht im Experimentschluessel und im Fehlerbudget:
   ein neuer Modellstand auf denselben Daten ist eine neue Betrachtung mit hoeherer Huerde. Verlauf:
     2026-12-14  Fassung mit Geduld 15 (Betrachtung 1)
     2026-12-18  Training mit Geduld 100 (bis 400 Runden, beste Stopp-Runde), Versiegelung im Produktionspfad */
var MODELLSTAND = '2026-12-18-voll';
function modellversion(){ return MODELLSTAND+'|'+JSON.stringify(TRAINING)+'|F'+3+'x'+300; }
var TRAINING_PRODUKTION = TRAINING;
var TRAINING_NL = { maxRunden:300, geduld:20, lernrate:0.02, bremse:0.0001, versteckt:16 };

function sperre(zeilenListen, stichtag){
  zeilenListen.forEach(function(liste){
    liste.forEach(function(z){
      if(z.r.datum>=stichtag) throw new Error('SPERRE: Spiel '+z.r.id+' ('+z.r.datum+') liegt am oder nach dem Stichtag '+stichtag+' und darf nicht zum Lernen oder Waehlen benutzt werden.');
    });
  });
}

/* Innerer Stopp-Split: Die letzten 15 % der Lernspiele (nach Datum) dienen NUR dem Abbruch des Trainings
   (welche Runde ist die beste). Die Gewichte lernen auf den uebrigen 85 %. Die Pruefsaisons dienen danach
   ausschliesslich dem Vergleich der Gruppen. So wird auf den Pruefsaisons nicht zugleich Runde und Gruppe gewaehlt. */
function teile(lernen){
  var d=lernen.map(function(z){ return z.r.datum; }).sort(), grenze=d[Math.floor(d.length*0.85)];
  return { training:lernen.filter(function(z){ return z.r.datum<grenze; }), stopp:lernen.filter(function(z){ return z.r.datum>=grenze; }), grenze:grenze };
}
/* Zweistufiges Training fuer alles, womit getippt wird (Auftrag 1.1 vom 20.12.2026):
   Stufe 1 bestimmt auf getrennten Daten (85 % Training, die zeitlich letzten 15 % Stoppblock) die beste Rundenzahl.
   Stufe 2 trainiert mit genau dieser Rundenzahl auf ALLEN uebergebenen Lernspielen. Ohne Stufe 2 landeten die neuesten
   Spiele - also gerade die neu freigegebenen - nur im Stoppblock und nie in den Gewichten.
   -> { modell (Stufe 2, fuer Tipps), wahl (Stufe 1, fuer Stopp-Verlust und Wirkungsvergleich), teilung } */
function zweistufig(lernen, gruppen, opt){
  var sp=teile(lernen), wahl=LA.trainieren(sp.training, sp.stopp, gruppen, opt);
  var modell=LA.trainieren(lernen, [], gruppen, Object.assign({}, opt, { festeRunden:wahl.runde }));
  modell.verlustPruefen=wahl.verlustPruefen;
  modell.rundenwahl={ runde:wahl.runde, training:sp.training.length, stopp:sp.stopp.length, stoppAb:sp.grenze, gewichtsspiele:lernen.length };
  return { modell:modell, wahl:wahl, teilung:sp };
}
/* Pruefen ueber mehrere Zeitfenster (walk-forward, Punkt 3 der Gesamtpruefung 15.12.2026): Je Fenster dienen zwoelf Monate
   als Pruefzeit, gelernt wird nur auf Spielen DAVOR. Fenster 0 endet am Stichtag, jedes weitere liegt ein Jahr frueher.
   Ein Merkmal bestaht nur, wenn die Huerde ueber alle Fenster zusammen genommen bestanden ist UND der Vorsprung in jedem Fenster
   positiv ist. Die Huerde selbst bleibt unveraendert. */
var FOLGEN_ANZAHL = 3, FOLGEN_MIN_SPIELE = 300;
function jahrZurueck(datum){ return (Number(datum.slice(0,4))-1)+datum.slice(4); }
function folgenBauen(zeilen, stichtag, anzahl){
  var folgen=[], ende=stichtag, n=anzahl===undefined?FOLGEN_ANZAHL:anzahl;
  for(var i=0;i<n;i++){
    var start=jahrZurueck(ende);
    var pr=zeilen.filter(function(z){ return z.r.datum>=start && z.r.datum<ende; });
    var le=zeilen.filter(function(z){ return z.r.datum<start; });
    if(pr.length>=FOLGEN_MIN_SPIELE && le.length>=FOLGEN_MIN_SPIELE) folgen.push({ start:start, ende:ende, lernen:le, pruefen:pr });
    ende=start;
  }
  return folgen;
}
/* Wahl der Gruppen, vorwaerts, auf EINER Spielmenge. Gibt Versuche, Wahl und Lernstand zurueck.
   Mit 'folgen' (aus folgenBauen) entscheidet die Pruefung ueber mehrere Zeitfenster; der berichtete Lernstand bleibt der der Einzelaufteilung. */
function waehle(name, lernen, pruefen, kandidaten, opt, folgen, champion, heute){
  var sp=teile(lernen), tr=sp.training, stopp=sp.stopp;
  if(folgen && folgen.length>=2) return waehleFolgen(name, lernen, pruefen, kandidaten, opt, folgen, sp, champion, heute);
  function trainiere(gr){ var m=LA.trainieren(tr, stopp, gr, opt), v=LA.verlusteAuf(m, pruefen); m.verlustPruefen=avg(v); return m; }
  var versuche=[], gewaehlt=[], aktuell=trainiere([]), basis=aktuell;
  var verluste=LA.verlusteAuf(aktuell, pruefen), stop=false;
  while(!stop){
    var rest=kandidaten.filter(function(g){ return gewaehlt.indexOf(g)<0; }), beste=null;
    if(!rest.length) break;
    rest.forEach(function(g){
      if(!testFrei()) return;
      var m=trainiere(gewaehlt.concat([g]));
      var v=LA.vergleich(pruefen, verluste, LA.verlusteAuf(m, pruefen));     /* aktuell minus neu: positiv = besser */
      var z=v.standardfehler>0 ? v.differenz/v.standardfehler : 0;
      versuche.push({ menge:name, schritt:gewaehlt.length+1, gruppe:g, zu:gewaehlt.slice(), verlustPruefen:round(m.verlustPruefen), vorsprung:round(v.differenz,5), standardfehler:round(v.standardfehler,5), z:round(z,2), besteHuerde:z>=HUERDE });
      if(z>=huerdeJetzt && (!beste || z>beste.z)) beste={ g:g, m:m, z:z };
    });
    if(beste){ gewaehlt.push(beste.g); aktuell=beste.m; verluste=LA.verlusteAuf(aktuell, pruefen); }
    else stop=true;
  }
  var l0=((opt&&opt.fachmodul)||FM).startLernstand();
  var vL0=LA.verlusteAuf(l0, pruefen), vEnde=LA.verlusteAuf(aktuell, pruefen), vgl=LA.vergleich(pruefen, vL0, vEnde);
  var kompakt=aktuell.versionen.filter(function(v,i){ return i===0 || i%25===0 || i===aktuell.versionen.length-1; });
  return {
    menge:name, spiele:{ lernen:lernen.length, training:tr.length, stopp:stopp.length, stoppAb:sp.grenze, pruefen:pruefen.length },
    versuche:versuche, gewaehlt:gewaehlt,
    pruefen:{ altesModellK6:round(avg(vL0)), nurBasisKalibriert:round(basis.verlustPruefen), ende:round(aktuell.verlustPruefen),
              vorsprungGegenK6:round(vgl.differenz,5), standardfehler:round(vgl.standardfehler,5), spiele:vgl.n, spieltage:vgl.spieltage },
    lernstand:{ name:'L'+aktuell.runde, runde:aktuell.runde, pruefsumme:aktuell.pruefsumme, gruppen:aktuell.gruppen, namen:aktuell.namen,
                standardisierung:rundeObj(aktuell.standardisierung), gewichte:aktuell.gewichte.map(function(r){ return r.map(function(x){ return round(x,5); }); }) },
    runden:kompakt.map(function(v){ return { lernstand:v.lernstand, verlustLernen:round(v.verlustLernen), verlustPruefen:round(v.verlustPruefen), pruefsumme:v.pruefsumme }; })
  };
}

/* Vergleich zweier Verlustlisten ueber alle Fenster (Listen sind je Fenster hintereinander gelegt). */
function bewerteFolgen(folgen, vAlt, vNeu){
  var alle=[]; folgen.forEach(function(f){ f.pruefen.forEach(function(z){ alle.push(z); }); });
  var gesamt=LA.vergleich(alle, vAlt, vNeu), z=gesamt.standardfehler>0?gesamt.differenz/gesamt.standardfehler:0, off=0, je=[];
  folgen.forEach(function(f){
    var a=vAlt.slice(off, off+f.pruefen.length), b=vNeu.slice(off, off+f.pruefen.length); off+=f.pruefen.length;
    var v=LA.vergleich(f.pruefen, a, b); je.push({ ab:f.start, bis:f.ende, spiele:v.n, vorsprung:round(v.differenz,5), z:round(v.standardfehler>0?v.differenz/v.standardfehler:0,2) });
  });
  return { z:z, gesamt:gesamt, je:je, stabil:je.every(function(x){ return x.vorsprung>0; }) };
}
/* Ein einzelner Kandidat (auch ein selbst gebildetes Merkmal in x) gegen die bisherige Wahl 'basis', ueber alle Fenster.
   huerde: z-Wert, vom Aufrufer gesetzt (er zaehlt jeden Versuch mit). opt.merkmale muss den Kandidaten kennen, wenn er nicht zu LA.MERKMALE gehoert. */
function pruefeKandidat(folgen, basis, name, opt, huerde){
  var vA=[], vK=[];
  folgen.forEach(function(f){
    var s2=teile(f.lernen), mA=LA.trainieren(s2.training, s2.stopp, basis, opt), mK=LA.trainieren(s2.training, s2.stopp, basis.concat([name]), opt);
    LA.verlusteAuf(mA, f.pruefen).forEach(function(x){ vA.push(x); }); LA.verlusteAuf(mK, f.pruefen).forEach(function(x){ vK.push(x); });
  });
  var b=bewerteFolgen(folgen, vA, vK);
  return { z:round(b.z,2), vorsprung:round(b.gesamt.differenz,5), standardfehler:round(b.gesamt.standardfehler,5), fenster:b.je, stabil:b.stabil, huerde:huerde, besteHuerde:b.z>=huerde && b.stabil };
}
function waehleFolgen(name, lernen, pruefen, kandidaten, opt, folgen, sp, champion, heute){
  var tr=sp.training, stopp=sp.stopp, cache={};
  var alle=[]; folgen.forEach(function(f){ f.pruefen.forEach(function(z){ alle.push(z); }); });
  function modellFuer(gr, i){
    var k=gr.join(',')+'|'+i; if(cache[k]) return cache[k];
    var f=folgen[i], s2=teile(f.lernen);
    return (cache[k]=LA.trainieren(s2.training, s2.stopp, gr, opt));
  }
  function verlustAlle(gr){ var v=[]; folgen.forEach(function(f,i){ LA.verlusteAuf(modellFuer(gr,i), f.pruefen).forEach(function(x){ v.push(x); }); }); return v; }
  function bewerte(vAlt, vNeu){ return bewerteFolgen(folgen, vAlt, vNeu); }
  var versuche=[], gewaehlt=[], vAktuell=verlustAlle([]), stop=false;
  while(!stop){
    var rest=kandidaten.filter(function(g){ return gewaehlt.indexOf(g)<0; }), beste=null;
    if(!rest.length) break;
    rest.forEach(function(g){
      if(!testFrei()) return;
      var gr=gewaehlt.concat([g]), vNeu=verlustAlle(gr), b=bewerte(vAktuell, vNeu), besteht=b.z>=huerdeJetzt && b.stabil;
      versuche.push({ menge:name, schritt:gewaehlt.length+1, gruppe:g, zu:gewaehlt.slice(), pruefart:'walk-forward', fenster:b.je,
                      vorsprung:round(b.gesamt.differenz,5), standardfehler:round(b.gesamt.standardfehler,5), z:round(b.z,2), stabil:b.stabil, besteHuerde:besteht });
      if(besteht && (!beste || b.z>beste.z)) beste={ g:g, z:b.z, v:vNeu };
    });
    if(beste){ gewaehlt.push(beste.g); vAktuell=beste.v; } else stop=true;
  }
  /* Champion und Challenger (champion.js): die Wahl von heute ist der Challenger; getippt wird mit dem Champion */
  var kandidatWahl=gewaehlt.slice();
  var ent=CH.entscheide(champion||null, kandidatWahl, {
    kandidatGegenChampion:function(){ if(!testFrei()) return { z:-Infinity, stabil:false, ausgelassen:true }; var b=bewerte(verlustAlle(champion.gruppen), verlustAlle(kandidatWahl)); return { z:b.z, stabil:b.stabil }; },
    championGegenBasis:function(){ if(!testFrei()) return { z:-Infinity, stabil:false, ausgelassen:true }; var b=bewerte(verlustAlle([]), verlustAlle(champion.gruppen)); return { z:b.z, stabil:b.stabil }; }
  }, huerdeJetzt, heute||null);
  gewaehlt=ent.champion.gruppen.slice();
  /* Berichtsteil wie bei der Einzelaufteilung: Lernstand der gewaehlten Gruppen, Pruefsaisons wie bisher */
  var l0=((opt&&opt.fachmodul)||FM).startLernstand(), aktuell=LA.trainieren(tr, stopp, gewaehlt, opt), basis=LA.trainieren(tr, stopp, [], opt);
  aktuell.verlustPruefen=avg(LA.verlusteAuf(aktuell, pruefen)); basis.verlustPruefen=avg(LA.verlusteAuf(basis, pruefen));
  var vL0=LA.verlusteAuf(l0, pruefen), vEnde=LA.verlusteAuf(aktuell, pruefen), vgl=LA.vergleich(pruefen, vL0, vEnde);
  var kompakt=aktuell.versionen.filter(function(v,i){ return i===0 || i%25===0 || i===aktuell.versionen.length-1; });
  return {
    menge:name, pruefart:'walk-forward', fenster:folgen.map(function(f){ return { ab:f.start, bis:f.ende, lernen:f.lernen.length, pruefen:f.pruefen.length }; }),
    spiele:{ lernen:lernen.length, training:tr.length, stopp:stopp.length, stoppAb:sp.grenze, pruefen:pruefen.length },
    versuche:versuche, gewaehlt:gewaehlt, challenger:kandidatWahl, champion:ent,
    pruefen:{ altesModellK6:round(avg(vL0)), nurBasisKalibriert:round(basis.verlustPruefen), ende:round(aktuell.verlustPruefen),
              vorsprungGegenK6:round(vgl.differenz,5), standardfehler:round(vgl.standardfehler,5), spiele:vgl.n, spieltage:vgl.spieltage },
    lernstand:{ name:'L'+aktuell.runde, runde:aktuell.runde, pruefsumme:aktuell.pruefsumme, gruppen:aktuell.gruppen, namen:aktuell.namen,
                standardisierung:rundeObj(aktuell.standardisierung), gewichte:aktuell.gewichte.map(function(r){ return r.map(function(x){ return round(x,5); }); }) },
    runden:kompakt.map(function(v){ return { lernstand:v.lernstand, verlustLernen:round(v.verlustLernen), verlustPruefen:round(v.verlustPruefen), pruefsumme:v.pruefsumme }; })
  };
}

/* Nichtlinearer Versuch je Menge (gezaehlt in ideen.json als NL-<menge>): kleines Netz auf ALLEN waehlbaren Gruppen gegen das
   gewaehlte lineare Modell, Pruefspiele wie bei der Wahl der Gruppen, gleiche Huerde. Uebernommen wird es nur bei bestandener Huerde. */
function nichtlinear(name, lernen, pruefen, kandidaten, gewaehlt, opt){
  if(!testFrei()) return { versuch:'NL-'+name, ausgelassen:'Testzahl des Versuchs erreicht (Fehlerbudget)', uebernommen:false };
  var sp=teile(lernen), lin=LA.trainieren(sp.training, sp.stopp, gewaehlt, opt), vLin=LA.verlusteAuf(lin, pruefen);
  var voll=LA.trainieren(sp.training, sp.stopp, kandidaten, opt);                       /* nur fuer Namen und Standardisierung */
  var nl=NL.trainieren(sp.training, sp.stopp, voll.namen, voll.standardisierung, TRAINING_NL), vNl=nl.verlusteAuf(pruefen);
  var v=LA.vergleich(pruefen, vLin, vNl), z=v.standardfehler>0?v.differenz/v.standardfehler:0;
  return { versuch:'NL-'+name, gruppen:kandidaten, verlustPruefenLinear:round(avg(vLin)), verlustPruefenNichtlinear:round(avg(vNl)), vorsprung:round(v.differenz,5), standardfehler:round(v.standardfehler,5),
           z:round(z,2), besteHuerde:z>=huerdeJetzt, runde:nl.runde, spiele:v.n, uebernommen:z>=huerdeJetzt };
}

/* Zwei Mengen: 'alle' = alle Spiele mit den sechs Ergebnis-Gruppen; 'mitAufstellung' = nur Spiele, zu denen
   Aufstellungsdaten vorliegen, mit den sechs Gruppen plus 'aufst'. Spiele ohne Aufstellungsdaten fallen
   spaeter auf den Lernstand der Menge 'alle' zurueck. */
function lauf(bestand, par, stichtag, opt, aufst, champions, heute, buch){
  opt=opt||TRAINING;
  var zeilen=FM.faelleBauen(bestand, par, aufst);
  var lernen=zeilen.filter(function(z){ return z.r.rolle==='lernen' && !z.r.zusatz && z.r.datum<stichtag; });
  var pruefen=zeilen.filter(function(z){ return z.r.rolle==='pruefen' && !z.r.zusatz && z.r.datum<stichtag; });
  sperre([lernen, pruefen], stichtag);
  var pool=zeilen.filter(function(z){ return (z.r.rolle==='lernen'||z.r.rolle==='pruefen') && !z.r.zusatz && z.r.datum<stichtag; });
  /* Pruefbuch (pruefbuch.js): gleicher Stand (Spiele, Ergebnisse, ALLE Merkmalswerte, Modellversion) = Wiederholung ohne neue Entscheidung;
     jeder neue Stand ist ein neuer Versuch mit seinem Anteil am 5-%-Budget, verteilt auf alle gezaehlten Ideen. */
  /* Zeitpunkt-Treue: Gruppen, die vor dem Spiel nicht bekannt sind (Wetter des Spieltags), stehen nicht zur Wahl; die Aufstellung nur im eigenen, zeitgestempelten Pfad */
  var GZ=gruppenZurWahl(FM), GA=GZ.alle, GM=GZ.mitAufstellung;
  var fp=PB.fingerabdruck(pool, LA.namenVon(GM)), look=null, mv=modellversion(), anm=null; huerdeJetzt=HUERDE;
  /* Fingerabdruck je Gruppe (nur zur Erklaerung): welche Werte haben sich seit dem letzten Versuch geaendert? */
  var fpGruppen={ spiele:PB.fingerabdruck(pool, []).summe, basis:PB.fingerabdruck(pool, LA.namenVon([])).summe }; GM.forEach(function(g){ fpGruppen[g]=PB.fingerabdruck(pool, LA.namenVon([g]).filter(function(n){ return LA.namenVon([]).indexOf(n)<0; })).summe; });
  if(buch!==undefined){
    anm=PB.anmelden(buch, 'merkmalswahl', fp, mv, anzahlIdeen(__dirname));
    if(anm.wiederholung) return { fpGruppen:fpGruppen, uebersprungen:true, grund:'gleicher Stand wie Versuch '+anm.versuch.nr+' ('+anm.versuch.am+'): Wiederholung, keine neue Entscheidung', look:anm.versuch.nr, fingerabdruck:fp, modellversion:mv };
    look=anm.nr; huerdeJetzt=anm.huerde;
  }
  setzeTestgrenze(anm&&anm.neu?anm.tests:null);
  var folgenAlle=folgenBauen(pool, stichtag), folgenAufst=folgenBauen(pool.filter(function(z){ return z.mitAufst; }), stichtag);
  var mengen=[ waehle('alle', lernen, pruefen, GA, opt, folgenAlle, champions&&champions.alle, heute) ];
  mengen[0].nichtlinear=nichtlinear('alle', lernen, pruefen, GA, mengen[0].gewaehlt, opt);
  if(aufst){
    var la=lernen.filter(function(z){ return z.mitAufst; }), pa=pruefen.filter(function(z){ return z.mitAufst; });
    if(la.length && pa.length){ var ma=waehle('mitAufstellung', la, pa, GM, opt, folgenAufst, champions&&champions.mitAufstellung, heute); ma.nichtlinear=nichtlinear('mitAufstellung', la, pa, GM, ma.gewaehlt, opt); mengen.push(ma); }
  }
  var versuche=[]; mengen.forEach(function(m){ m.versuche.forEach(function(v){ versuche.push(v); }); });
  var ergebnis={ fpGruppen:fpGruppen, schema:2, stichtag:stichtag, huerde:huerdeJetzt, betrachtung:look, pruefbuch:anm&&anm.neu?{ versuch:anm.nr, alpha:anm.alpha, alphaJeTest:anm.alphaJeTest, tests:anm.tests, testsTatsaechlich:testStand().gezaehlt, testsAusgelassen:testStand().ausgelassen }:null, fingerabdruck:fp, modellversion:mv, zaehlerVersuche:versuche.length, mengen:mengen,
           regeln:{ lernenAuf:'Rolle lernen, vor Stichtag', waehlenAuf:'walk-forward: '+FOLGEN_ANZAHL+' Zeitfenster zu je zwoelf Monaten vor dem Stichtag, je Fenster nur auf Spielen davor gelernt; Huerde ueber alle Fenster, Vorsprung in jedem Fenster positiv', versiegelt:'alle Spiele ab Stichtag, Holdout-Saisons ebenfalls nicht angesehen' } };
  huerdeJetzt=HUERDE; setzeTestgrenze(null);
  return ergebnis;
}
function avg(a){ var s=0; a.forEach(function(x){ s+=x; }); return s/a.length; }
function round(x,n){ var f=Math.pow(10,n===undefined?4:n); return Math.round(x*f)/f; }
function rundeObj(st){ var o={ mittel:{}, streuung:{} }; Object.keys(st.mittel).forEach(function(k){ o.mittel[k]=round(st.mittel[k],6); o.streuung[k]=round(st.streuung[k],6); }); return o; }

/* Der Holdout wird nur dann erneut ausgewertet (Bootstrap im Bericht), wenn der aktuelle Lernstand GENAU der ist, der beim
   protokollierten Blick benutzt wurde. Sonst waere es ein weiterer, unprotokollierter Blick auf dieselben Spiele. */
function holdoutFreigabe(vers, kennung, pruefsumme){
  var b=(vers.blicke||[]).filter(function(x){ return x.gehoert_zu===kennung; })[0];
  if(!b) return { ok:false, grund:'kein protokollierter Blick' };
  if(!b.pruefsumme) return { ok:false, grund:'Blick ohne Pruefsumme protokolliert' };
  if(b.pruefsumme!==pruefsumme) return { ok:false, grund:'Lernstand hat sich seit dem protokollierten Blick geaendert (Pruefsumme '+pruefsumme+' statt '+b.pruefsumme+')' };
  return { ok:true };
}
/* Training mit dauerhaftem Zwischenspeicher, wenn die Umgebung MODELL_CACHE einen Ordner nennt (im Lauf per actions/cache aufbewahrt).
   Unveraenderte Trainings (gleiche Spiele, Werte, Gruppen, Einstellung, Modellstand) werden dann nicht neu gerechnet. */
var CACHE_GETEILT=null;
function trainingMitCache(basis){
  basis=basis||TRAINING; if(!process.env.MODELL_CACHE) return basis;
  if(!CACHE_GETEILT) CACHE_GETEILT=require('./modellcache.js').neu(process.env.MODELL_CACHE);
  return Object.assign({}, basis, { cache:CACHE_GETEILT, modellstand:MODELLSTAND });
}
function cacheStand(){ return CACHE_GETEILT?CACHE_GETEILT.stand():null; }
function setzeHuerde(h){ huerdeJetzt=h===undefined||h===null?HUERDE:h; return huerdeJetzt; }   /* fuer den Lernverlauf: Huerde aus dem Pruefbuch der Simulation */
/* Gruppen, die der Merkmalswahl zur Verfuegung stehen: nichts, was erst am Spieltag bekannt ist (Wetter); die Aufstellung nur im eigenen Pfad mitAufstellung */
function gruppenZurWahl(FMx){ var QA=require('./quellenarchiv.js'); return { alle:QA.erlaubteGruppen(FMx.gruppen), mitAufstellung:FMx.gruppenMitZusatz.filter(function(g){ return g==='aufst' || !QA.NICHT_VORAB[g]; }) }; }
module.exports={ gruppenZurWahl:gruppenZurWahl, setzeTestgrenze:setzeTestgrenze, testStand:testStand, trainingMitCache:trainingMitCache, cacheStand:cacheStand, setzeHuerde:setzeHuerde, MODELLSTAND:MODELLSTAND, modellversion:modellversion, pruefeKandidat:pruefeKandidat, bewerteFolgen:bewerteFolgen, folgenBauen:folgenBauen, FOLGEN_ANZAHL:FOLGEN_ANZAHL, holdoutFreigabe:holdoutFreigabe, teile:teile, zweistufig:zweistufig, zFuer:zFuer, anzahlIdeen:anzahlIdeen, lauf:lauf, waehle:waehle, sperre:sperre, HUERDE:HUERDE, TRAINING:TRAINING, TRAINING_PRODUKTION:TRAINING_PRODUKTION, TRAINING_NL:TRAINING_NL };

if(require.main===module){
  var hier=__dirname, nurPruefen=process.argv.indexOf('--nur-pruefen')>=0;
  var aliases=JSON.parse(fs.readFileSync(path.join(hier,'..','data','aliases.json'),'utf8'));
  var modell=JSON.parse(fs.readFileSync(path.join(hier,'generated','modell.json'),'utf8'));
  var vers=JSON.parse(fs.readFileSync(path.join(hier,'versiegelt.json'),'utf8'));
  var af=path.join(hier,'..','data','generated','aufstellung.json');
  var aufst=fs.existsSync(af)?JSON.parse(fs.readFileSync(af,'utf8')):null;
  var bestand=L.bestandLaden(path.join(hier,'..','data','generated'), aliases);
  var cf=path.join(hier,'generated','champion.json'), xf=path.join(hier,'generated','experimente.json');
  var alteChamp=fs.existsSync(cf)?JSON.parse(fs.readFileSync(cf,'utf8')).mengen:null;
  var buch=PB.laden()||PB.leer();
  var t0=Date.now(), e=lauf(bestand, modell.parameter, vers.stichtag, trainingMitCache(), aufst, alteChamp, bestand.heute, buch);
  if(e.uebersprungen){ console.log('Wahl der Merkmale uebersprungen (Pruefbuch): '+e.grund+'. Es gilt die letzte Entscheidung (champion.json, lagen.json).'); if(!nurPruefen){ PB.eintragen(buch, { wiederholung:true, versuch:buch.versuche.filter(function(v){ return v.nr===e.look; })[0] }, 'merkmalswahl', e.fingerabdruck, e.modellversion, bestand.heute); PB.speichern(buch); } process.exit(0); }
  console.log('Stichtag '+e.stichtag+' · '+Math.round((Date.now()-t0)/1000)+' s · Versuche gesamt '+e.zaehlerVersuche+' · Pruefbuch-Versuch '+e.betrachtung+' (Huerde '+e.huerde+') · Zwischenspeicher '+JSON.stringify(cacheStand()));
  e.mengen.forEach(function(m){
    console.log('Menge '+m.menge+': Lernspiele '+m.spiele.lernen+' · Pruefspiele '+m.spiele.pruefen+' · gewaehlt: '+(m.gewaehlt.join(', ')||'keine'));
    console.log('  Log-Loss Pruefsaisons: altes Modell K6 '+m.pruefen.altesModellK6+' · Ende '+m.pruefen.ende+' · Vorsprung gegen K6 '+m.pruefen.vorsprungGegenK6+' (SE '+m.pruefen.standardfehler+')');
    if(m.nichtlinear){ var n=m.nichtlinear; console.log('  Nichtlinear '+n.versuch+': linear '+n.verlustPruefenLinear+' · Netz '+n.verlustPruefenNichtlinear+' · Vorsprung '+n.vorsprung+' (SE '+n.standardfehler+') z='+n.z+(n.besteHuerde?'  <- Huerde bestanden':'  (Huerde nicht bestanden)')); }
    m.versuche.forEach(function(v){ console.log('  Schritt '+v.schritt+' '+v.gruppe.padEnd(8)+' z='+v.z+(v.fenster?' ['+v.fenster.map(function(f){ return f.z; }).join('/')+']':'')+(v.besteHuerde?'  <- Huerde bestanden':'')); });
  });
  if(nurPruefen){ console.log('Nur geprueft, nichts geschrieben.'); process.exit(0); }
  var neueChamp={}; e.mengen.forEach(function(m){ if(m.champion) neueChamp[m.menge]=m.champion.champion; });
  fs.writeFileSync(cf, JSON.stringify({ schema:1, hinweis:'Champion = Merkmalswahl, mit der der Core tippt (champion.js). Ersetzt wird er nur nach fester Regel.', mengen:neueChamp },null,1)+'\n');
  var reg=EX.ergaenzen(fs.existsSync(xf)?JSON.parse(fs.readFileSync(xf,'utf8')):null, EX.ausLagen(e), bestand.heute);
  fs.writeFileSync(xf, JSON.stringify(reg.register,null,1)+'\n');
  console.log('Experimentregister: '+reg.neu+' neu, '+reg.wiederholt+' wiederholt, gesamt '+reg.register.eintraege.length+'. Champion: '+e.mengen.map(function(m){ return m.menge+' '+(m.champion?m.champion.aktion:'-')+' ['+m.gewaehlt.join(',')+']'; }).join(' · '));
  fs.writeFileSync(path.join(hier,'generated','lagen.json'), JSON.stringify(e,null,1)+'\n');
  var angen=[]; e.mengen.forEach(function(m){ (m.versuche||[]).forEach(function(v){ if(v.besteHuerde) angen.push(m.menge+':'+v.gruppe+' z '+v.z); }); });
  var vorher=buch.versuche.filter(function(v){ return v.art==='merkmalswahl' && v.ergebnis && v.ergebnis.fpGruppen; }).pop(), geaendert=vorher?Object.keys(e.fpGruppen).filter(function(k){ return vorher.ergebnis.fpGruppen[k]!==e.fpGruppen[k]; }):null;
  console.log('Neuer Stand gegenueber dem letzten Merkmalswahl-Versuch'+(vorher?' ('+vorher.nr+'): geaendert '+(geaendert.join(', ')||'nur Modellversion'):': kein Vergleich gespeichert')+'.');
  PB.eintragen(buch, { neu:true, nr:e.pruefbuch.versuch, kennung:['merkmalswahl', e.fingerabdruck.n+'-'+e.fingerabdruck.summe, e.modellversion].join('|'), alpha:e.pruefbuch.alpha, alphaJeTest:e.pruefbuch.alphaJeTest, huerde:e.huerde, tests:e.pruefbuch.tests }, 'merkmalswahl', e.fingerabdruck, e.modellversion, bestand.heute, { bestanden:angen, testsTatsaechlich:e.pruefbuch.testsTatsaechlich, testsAusgelassen:e.pruefbuch.testsAusgelassen, fpGruppen:e.fpGruppen, geaendertSeit:vorher?{ versuch:vorher.nr, gruppen:geaendert }:null });
  PB.speichern(buch);
  console.log('lagen.json geschrieben. Betrachtung '+e.betrachtung+', Huerde '+e.huerde+'.');
}
