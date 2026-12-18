/* ===================================================================================
   t112 - Zeitpunkt-Treue aller Merkmale auf ECHTEN Daten (alle Laender, alle Quellen).
   Fuer einen Spieltag D gilt: Die Merkmale eines Spiels am Tag D (und davor) duerfen sich nicht aendern,
   wenn alles entfernt wird, was erst ab dem Tag D bekannt war:
     - Ergebnisse und Spiele nach D (Spiele am Tag D bleiben, ihr Ergebnis geht erst nach dem Tag ein),
     - Europapokal- und Pokaltermine ab D, Nachrichtentage ab D,
     - Trainer-Amtszeiten, die ab D beginnen; Amtsenden ab D werden unbekannt (Amt "laeuft noch").
   Ausnahme mit Absicht: Wetter (gemessenes Tageswetter des Spieltags) ist als NICHT_VORAB gekennzeichnet
   und wird von Merkmalswahl und Produktion ausgeschlossen; hier wird gezeigt, dass es die EINZIGE Gruppe ist,
   die Informationen vom Spieltag selbst nutzt (Gegenprobe: der Test sieht diese Abweichung).
   Pokal-Abdeckung (welche Land-Saison vollstaendige Pokaldaten hat) ist eine Angabe ueber die Datenlage,
   kein Ergebnis, und bleibt unveraendert.
   Aufstellungen (aufstellung.json) haengen nicht von anderen Spielen ab und sind in tm_aufstellung.py
   zeitpunkttreu gebaut (Marktwert streng vor dem Spieltag, Kader der 90 Tage davor).
   Ohne Daten (core/data/generated fehlt) wird der Test als uebersprungen gemeldet.
   =================================================================================== */
var fs=require('fs'), path=require('path');
var u=require('./umgebung.js');
var LA=require('../core/model/lagen.js'), L=require('../core/model/lauf.js');
var GEN=path.join(__dirname,'..','core','data','generated');
var WETTER=LA.MERKMALE.wetter;

function abschneiden(b, D){
  var n={ spiele:0, europa:0, pokal:0, nachrichten:0, trainerBeginn:0, trainerEnde:0 };
  var jeLand={}; Object.keys(b.jeLand).forEach(function(l){ jeLand[l]=b.jeLand[l].filter(function(r){ if(r.datum>D){ n.spiele++; return false; } return true; }); });
  function termine(t, k){ if(!t) return t; var o={}; Object.keys(t).forEach(function(team){ o[team]=t[team].filter(function(d){ if(d>=D){ n[k]++; return false; } return true; }); }); return o; }
  var na=null; if(b.nachrichten){ na={}; Object.keys(b.nachrichten).forEach(function(team){ var e=b.nachrichten[team], tg={}; Object.keys(e.tage||{}).forEach(function(d){ if(d<D) tg[d]=e.tage[d]; else n.nachrichten++; }); na[team]=Object.assign({}, e, { tage:tg }); }); }
  var tr=null; if(b.trainer){ tr={}; Object.keys(b.trainer).forEach(function(team){ tr[team]=b.trainer[team].filter(function(a){ if(a[0]>=D){ n.trainerBeginn++; return false; } return true; }).map(function(a){ if(a[1] && a[1]>=D){ n.trainerEnde++; return [a[0], null]; } return a; }); }); }
  var we=null; if(b.wetter){ we={}; Object.keys(b.wetter).forEach(function(team){ var o={}; Object.keys(b.wetter[team]).forEach(function(d){ if(d<D) o[d]=b.wetter[team][d]; }); we[team]=o; }); }
  return { b:{ jeLand:jeLand, europa:termine(b.europa,'europa'), pokal:b.pokal?{ teams:termine(b.pokal.teams,'pokal'), abgedeckt:b.pokal.abgedeckt }:null,
               stadien:b.stadien, wetter:we, trainer:tr, nachrichten:na }, entfernt:n };
}
function ohneWetter(x){ var o={}; Object.keys(x).forEach(function(k){ if(WETTER.indexOf(k)<0) o[k]=x[k]; }); return o; }

if(!fs.existsSync(path.join(GEN,'katalog.json'))){
  u.pruef('Keine echten Daten vorhanden - Test uebersprungen', true);
} else {
  var aliases=JSON.parse(fs.readFileSync(path.join(__dirname,'..','core','data','aliases.json'),'utf8'));
  var bestand=L.bestandLaden(GEN, aliases);
  var P=JSON.parse(fs.readFileSync(path.join(__dirname,'..','core','model','generated','modell.json'),'utf8')).parameter;   /* wie aufnahme_lauf.kontextLaden */
  function bauen(b, land){ return LA.zeilenFuerLand(b.jeLand[land], P, b.europa, b.stadien, b.wetter, b.pokal, b.trainer, b.nachrichten); }
  /* Feste Spieltage plus automatisch gesuchte Tage, an denen Information VOM Spieltag selbst vorliegt (sonst waere der Test dort blind):
     ein Spiel, fuer dessen Mannschaften an diesem Tag Nachrichten gezaehlt sind, und ein Spiel am ersten Amtstag eines neuen Trainers. */
  var TAGE=['2019-03-30','2022-10-15','2025-04-12'], naTage=[], trTage=[];
  Object.keys(bestand.jeLand).forEach(function(l){ bestand.jeLand[l].forEach(function(r){
    var na=bestand.nachrichten||{}, a=na[r.heimKey], g=na[r.gastKey];
    if(a && g && ((a.tage||{})[r.datum] || (g.tage||{})[r.datum])) naTage.push(r.datum);
    var tr=bestand.trainer||{}; if(tr[r.heimKey] && tr[r.gastKey]) [r.heimKey,r.gastKey].forEach(function(k){ tr[k].forEach(function(t){ if(t[0]===r.datum) trTage.push(r.datum); }); });
  }); });
  naTage.sort(); trTage.sort();
  u.pruef('Tage mit Information vom Spieltag selbst gefunden (Nachrichten '+naTage.length+', Trainer-Amtsbeginn '+trTage.length+')', naTage.length>0 && trTage.length>0);
  if(naTage.length) TAGE.push(naTage[0]); if(trTage.length) TAGE.push(trTage[Math.floor(trTage.length/2)]);
  var voll={}; Object.keys(bestand.jeLand).forEach(function(l){ voll[l]=bauen(bestand, l); });
  TAGE.forEach(function(D){
    u.block('Spieltag '+D);
    var c=abschneiden(bestand, D), gleichOhneWetter=true, verglichen=0, amTag=0, wetterAnders=0, ersterFehler=null;
    Object.keys(bestand.jeLand).forEach(function(l){
      var kurz=bauen(c.b, l), lang=voll[l];
      for(var i=0;i<kurz.length;i++){
        var a=kurz[i], z=lang[i];
        if(a.r.id!==z.r.id){ gleichOhneWetter=false; ersterFehler=ersterFehler||('Reihenfolge '+l+' '+i); break; }
        verglichen++; if(a.r.datum===D) amTag++;
        if(JSON.stringify(ohneWetter(a.x))!==JSON.stringify(ohneWetter(z.x))){ gleichOhneWetter=false; if(!ersterFehler){ var diff=Object.keys(a.x).filter(function(k){ return a.x[k]!==z.x[k]; }); ersterFehler=l+' '+a.r.datum+' '+a.r.id+': '+diff.join(','); } }
        if(JSON.stringify(a.x)!==JSON.stringify(z.x)) wetterAnders++;
      }
    });
    var e=c.entfernt;
    u.pruef('Es wurde wirklich etwas entfernt (Spiele '+e.spiele+', Europa '+e.europa+', Pokal '+e.pokal+', Nachrichtentage '+e.nachrichten+', Trainer-Beginne '+e.trainerBeginn+', Amtsenden '+e.trainerEnde+')', e.spiele>0 && e.nachrichten>0 && e.trainerBeginn>0);
    u.pruef(verglichen+' Spiele bis einschliesslich '+D+' ('+amTag+' am Tag selbst): alle Merkmale ausser Wetter unveraendert'+(ersterFehler?' - erste Abweichung: '+ersterFehler:''), gleichOhneWetter && amTag>0);
    if(D<'2026-01-01') u.pruef('Gegenprobe: das Tageswetter des Spieltags fehlt jetzt und wird als Abweichung gesehen ('+wetterAnders+' Spiele) - der Vergleich ist nicht blind', wetterAnders>0);
  });
}
process.exit(u.bilanz()?1:0);
